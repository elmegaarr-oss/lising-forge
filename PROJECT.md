# ListingForge — Project Context

**Статус:** MVP готов (Ollama + NOWPayments + Railway)
**Дата:** 5 апреля 2026
**Владелец:** Hui

---

## Суть проекта

Генератор SEO-карточек товаров для маркетплейсов (Amazon/Shopify/Etsy/eBay/WB). Одна форма → AI генерирует листинги на 8 языков.

- **MVP:** Ollama (бесплатно, локально)
- **Потом:** OpenAI (лучше качество, нужна карта)
- **Платежи:** NOWPayments (крипто) → TrustWallet → Garantex → рубли
- **Хостинг:** Railway (free tier)

---

## Технологии

| Компонент | Технология |
|-----------|-----------|
| Фреймворк | Next.js 15 |
| БД + Auth | Supabase |
| AI (сейчас) | Ollama (Mistral 7B) |
| AI (потом) | OpenAI GPT-4o-mini |
| Платежи | NOWPayments |
| Хостинг | Railway |

---

## 5 проектов (в очереди)

1. **ListingForge** ✅ (товары) — ТЕКУЩИЙ
2. **ReviewReply** (ответы на отзывы)
3. **CompetitorSpy** (анализ конкурентов)
4. **BrandKit** (названия брендов)
5. **PhotoBoost** (улучшение фото)

Все на одном ядре (auth, платежи, UI).

---

## Финансы

- **Стоимость (сейчас):** $0/месяц (Ollama бесплатно)
- **Цена за листинг:** $0.30-0.50
- **Маржа:** ~90% (себестоимость $0.02-0.03 через OpenAI или $0 через Ollama)

---

## Что нужно сделать перед лаунчем

1. Скачать Ollama (https://ollama.ai)
2. Создать Supabase проект → запустить schema.sql
3. Создать Google OAuth (console.cloud.google.com)
4. Зарегистрироваться на NOWPayments → API ключи
5. Создать Bybit кошелёк (для вывода крипто)
6. Настроить Railway (git push → автодеплой)

**Подробно:** Читай CHANGELOG.md для истории изменений.
