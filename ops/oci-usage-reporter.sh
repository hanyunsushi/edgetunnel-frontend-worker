#!/usr/bin/env bash
set -euo pipefail

CONFIG_FILE="${OCI_USAGE_CONFIG:-/etc/kreeper-oci-usage.conf}"
STATE_FILE="${OCI_USAGE_STATE:-/var/lib/kreeper-oci-usage/state}"

[[ -r "$CONFIG_FILE" ]] || { echo "Missing $CONFIG_FILE" >&2; exit 1; }
# shellcheck disable=SC1090
source "$CONFIG_FILE"
[[ -n "${OCI_USAGE_URL:-}" && -n "${OCI_USAGE_TOKEN:-}" ]] || { echo "OCI_USAGE_URL and OCI_USAGE_TOKEN are required" >&2; exit 1; }

interface="$(ip -o route show default | awk 'NR == 1 { print $5 }')"
[[ "$interface" =~ ^[A-Za-z0-9_.:-]+$ ]] || { echo "Unable to determine the default network interface" >&2; exit 1; }
counter_file="/sys/class/net/$interface/statistics/tx_bytes"
[[ -r "$counter_file" ]] || { echo "Missing transmit counter for $interface" >&2; exit 1; }

current_counter="$(tr -d '[:space:]' < "$counter_file")"
[[ "$current_counter" =~ ^[0-9]+$ ]] || { echo "Invalid transmit counter" >&2; exit 1; }
month="$(date -u +%Y-%m)"

mkdir -p "$(dirname "$STATE_FILE")"
chmod 700 "$(dirname "$STATE_FILE")"
previous_month=''
previous_counter=''
used_bytes=0
if [[ -r "$STATE_FILE" ]]; then
	# shellcheck disable=SC1090
	source "$STATE_FILE"
fi

if [[ "${previous_month:-}" == "$month" && "${previous_counter:-}" =~ ^[0-9]+$ && "${used_bytes:-}" =~ ^[0-9]+$ ]]; then
	if (( current_counter >= previous_counter )); then
		used_bytes=$((used_bytes + current_counter - previous_counter))
	else
		# The interface counter reset after a reboot; start from its new value.
		used_bytes=$((used_bytes + current_counter))
	fi
else
	used_bytes=0
fi

tmp_state="${STATE_FILE}.tmp"
payload="$(printf '{"month":"%s","usedBytes":%s,"interface":"%s"}' "$month" "$used_bytes" "$interface")"
curl --fail --silent --show-error --connect-timeout 10 --max-time 30 \
	-H 'Content-Type: application/json' \
	-H "Authorization: Bearer $OCI_USAGE_TOKEN" \
	--data "$payload" \
	"$OCI_USAGE_URL" >/dev/null

umask 077
printf 'previous_month=%q\nprevious_counter=%q\nused_bytes=%q\n' "$month" "$current_counter" "$used_bytes" > "$tmp_state"
mv "$tmp_state" "$STATE_FILE"
