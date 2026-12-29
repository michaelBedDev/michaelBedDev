<p align="center">
  <a href="https://github.com/michaelBedDev?tab=repositories"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/card.svg" /><img src="assets/card-light.svg" width="100%" alt="My latest project and my weekly contributions over the last year" /></picture></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/contributions.svg" /><img src="assets/contributions-light.svg" alt="Contributions in the last year" /></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/best-week.svg" /><img src="assets/best-week-light.svg" alt="Contributions in my best week of the last year" /></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="assets/stars.svg" /><img src="assets/stars-light.svg" alt="GitHub stars" /></picture>
</p>

---

I'm Miguel, a backend developer from Galicia, Spain. Mostly TypeScript, Python and Postgres. | [email](mailto:miguelcaamanomartinez@gmail.com)

- *Tía, ha vuelto* ("girl, it's back") is an unofficial Telegram bot that tells you when a size is back in stock or drops in price, across 38 fashion, beauty and home shops, Zara included. 135 people have signed up and 65 of them follow at least one product (December 2026). The code is private, so here is how it works:
  - Four Python services around Postgres, on a VPS: the bot (aiogram), an API (FastAPI), a worker that checks stock and prices, and a notifier that sends the alerts. The bot never touches the database, it only talks to the API
  - The hard part was sending many alerts at once. They wait in a Postgres queue, so a failed send is retried instead of lost, and a slow chat no longer holds up everyone else. In a simulated sale night with 862 alerts, the last user went from waiting 55 seconds to 23
- [tiktok-to-obsidian](https://github.com/michaelBedDev/tiktok-to-obsidian) watches the TikToks you saved for later and writes the useful bits into your Obsidian notes
- [finXMap](https://fintech-map.vercel.app) puts Spanish Twitter on a map, province by province ([code](https://github.com/michaelBedDev/fintech-map))
- [sakura city pop 90s](https://github.com/michaelBedDev/omarchy-sakura-city-pop-90s-theme) is my Omarchy theme, and where the colours up there come from
- [dotfiles](https://github.com/michaelBedDev/dotfiles) is my vaporwave GNOME setup on Debian
