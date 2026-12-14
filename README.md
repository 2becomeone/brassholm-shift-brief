# brassholm-shift-brief
# Brassholm Shift Brief

A small, browser-based companion to Brassholm Shift for putting Windows problems into words, comparing reports, and making sense of NVIDIA Xid log entries.

**[Open the browser tool](https://2becomeone.github.io/brassholm-shift-brief/)**

---

## What is it?

Troubleshooting a PC can get frustrating, especially when you're trying to explain a problem to someone else.

You might have a Windows stop code, a series of unexpected restarts, a display driver issue, or a collection of NVIDIA Xid entries that aren't particularly easy to read at first glance.

Brassholm Shift Brief is meant to make that process a little easier.

It gives you a place to put together a readable support brief, compare previously exported reports, or summarize NVIDIA Xid entries without having to send your logs to an online service.

The idea is simple: collect the information that matters, make it easier to understand, and let you decide what gets shared.

## What it can do

### Windows support briefs

Describe what's happening with your PC using a few basic details:

- Select the problem you're experiencing.
- Record any recent Windows, driver, software, or hardware changes.
- Describe how frequently the problem occurs.
- Include a Windows stop code if you have one.

The tool turns those details into a short support request that you can review before sharing.

### Compare PC reports

Have multiple Windows reports you want to look at together?

You can import up to 50 `.shiftbrief` files and compare their recorded information in one place.

The comparison covers:

- Application errors
- Unexpected restarts
- Display recoveries
- Installed updates
- Failed updates

It also accounts for unavailable information rather than treating missing records as zero.

### NVIDIA Xid summaries

The GPU log section accepts NVIDIA Xid entries from Linux kernel logs.

It identifies supported Xid records, counts occurrences, and produces a readable summary.

A few things worth knowing:

- Repeated entries are counted separately.
- Different Xid codes are grouped together.
- Entries that don't match the supported format are reported separately.
- The summary does not attempt to diagnose the underlying hardware or software problem.

It's intended to make large log excerpts easier to discuss, not replace proper GPU troubleshooting.

## Privacy

Privacy was an important consideration when building this project.

The browser tool processes its inputs locally using JavaScript. It doesn't require an account or send the information you enter to a cloud-based AI service.

There is no application-side analytics or log-upload feature.

A few things to keep in mind:

- Your input stays within the browser page while you use the tool.
- Imported `.shiftbrief` files are read locally.
- Generated briefs are previewed before you copy or save them.
- The tool does not automatically post anything to a forum or support service.
- Your browser or operating system may have its own clipboard synchronization features.

You remain responsible for checking a brief before sharing it. Avoid including passwords, personal information, or other sensitive details in log excerpts.

## Getting started

There isn't much to install.

**Use it online**

Visit:

https://2becomeone.github.io/brassholm-shift-brief/

**Run it locally**

Clone the repository:

```bash
git clone https://github.com/2becomeone/brassholm-shift-brief.git
```

Open the project directory:

```bash
cd brassholm-shift-brief
```

Then open `index.html` in your browser.

A local web server can also be used if you prefer:

```bash
python -m http.server 8000
```

Open:

```text
http://localhost:8000
```

No package installation, API key, account, or build process is required for the browser version.

JavaScript must be enabled.

## Screenshots

A look at the different parts of the project.

### Investigating an issue

![Investigate view](Shift-investigate.png)

### Overview

![Overview view](Shift-overview.png)

### Timeline

![Timeline view](Shift-timeline.png)

## A note about accuracy

Brassholm Shift Brief is a reporting and log-summarization tool.

It doesn't repair Windows, install drivers, monitor your GPU in real time, or establish the root cause of a hardware failure.

A recurring error can be useful evidence, but it isn't automatically proof of what's causing a problem.

Always compare generated summaries with the original logs and system information when investigating an issue.

## Project structure

The browser version is intentionally lightweight.

| File | Purpose |
|---|---|
| `index.html` | Main application and interface |
| `brief.js` | Support brief generation and Xid parsing |
| `brief.css` | Brief interface styling |
| `shift.js` | Interactive product tour |
| `shift.css` | Main page styling |
| `Shift-investigate.png` | Investigation screenshot |
| `Shift-overview.png` | Overview screenshot |
| `Shift-timeline.png` | Timeline screenshot |

## Development

This project is built with standard web technologies:

- HTML
- CSS
- JavaScript

There is no frontend framework or dependency installation required by the browser application.

If you make changes, you can simply refresh the page to test them.

## Contributing

Suggestions, bug reports, and improvements are welcome.

If something isn't working as expected, please open an issue and include:

- What you were trying to do.
- What you expected to happen.
- What actually happened.
- Steps to reproduce the issue, if possible.

Please remove personal information and sensitive system details from any logs or screenshots you share.

## License

See the [LICENSE](LICENSE) file for the terms that apply to this project.

---

**Brassholm Shift Brief**

Built to make troubleshooting a little easier, without making your system information someone else's business.
