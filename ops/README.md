# OCI usage reporter

This reporter estimates monthly OCI egress from the default network interface's `tx_bytes` counter and sends only the accumulated byte count, UTC month, and interface name to the Worker.

It is intentionally separate from the AnyTLS node configuration. It does not read proxy credentials or alter network routing.

## Install

1. Copy `oci-usage-reporter.sh` to `/usr/local/sbin/kreeper-oci-usage-reporter` and make it executable.
2. Create `/etc/kreeper-oci-usage.conf` with mode `600`:

   ```bash
   OCI_USAGE_URL='https://proxy.kreeper.cc/oci-usage'
   OCI_USAGE_TOKEN='set-the-same-random-secret-as-the-Worker-OCI_USAGE_TOKEN-binding'
   ```

3. Copy the service and timer files to `/etc/systemd/system/`, then run:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now kreeper-oci-usage.timer
   sudo systemctl start kreeper-oci-usage.service
   ```

## Scope

- The Worker accepts reports only for the current UTC month and rejects values above 10 TB.
- The estimate includes all packets sent by the selected interface, so it can differ from OCI billing's internet-egress meter.
- The first run after installation or a UTC-month rollover establishes the counter baseline and reports zero; subsequent runs add the observed delta.
