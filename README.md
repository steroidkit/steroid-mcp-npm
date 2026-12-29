# @steroidkit/mcp

Runs the [Steroid](https://steroidkit.com) MCP server for coding agents that
install MCP servers via npm/npx (for example, from the Official MCP Registry
or a client that expects an `npx`-style command).

Steroid's engine is a closed-source CLI, distributed separately. This
package is a thin wrapper: on first run, if `steroid` isn't already
installed, it runs the official installer from
[steroidkit/releases](https://github.com/steroidkit/releases), then execs
`steroid mcp-server` with inherited stdio. On later runs it just execs the
already-installed binary directly.

## Use

```json
{
  "mcpServers": {
    "steroid": {
      "command": "npx",
      "args": ["-y", "@steroidkit/mcp"]
    }
  }
}
```

## What this installs

The first run may download and run the official Steroid installer
(macOS/Linux: `install.sh`; Windows: `install.ps1`) from
`github.com/steroidkit/releases` if `steroid` isn't already on this machine.
Review those scripts before running them; they live in that separate
repository, not this one.

## License

MIT for the contents of this package. The Steroid CLI engine is proprietary
and distributed separately (see [steroidkit.com](https://steroidkit.com)).
