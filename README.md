# Ola — сайт салона кухонной мебели (Алматы)

Статичный сайт для GitHub Pages: без базы данных и сборки. Заявки уходят в WhatsApp салона.

Сделан на основе шаблона ADL (дизайн тот же, оформление, тексты и данные — под Ola).

## Где что менять
- `assets/js/config.js` — телефон, WhatsApp, адрес, часы, координаты, **работы в галерее**, пункты конфигуратора.
- `assets/img/works/` — фото работ (из карточки салона в 2ГИС). Новая работа = фото в папку + объект в `WORKS`.
- `index.html` — тексты секций, SEO-теги.
- `assets/css/main.css` — цвета в `:root` (`--plum` — фирменный сливовый).

## Данные салона (2ГИС)
- ул. Кабдолова, 2, офис 7, 1 этаж, Ауэзовский район
- +7 701 715 68 88 (WhatsApp тот же), Instagram @kuhni_ola_almaty
- Пн–Пт 10:00–18:00, Сб–Вс выходной
- https://2gis.kz/almaty/firm/9429940000797297

## Публикация на GitHub Pages
1. Создайте пустой репозиторий на github.com (например `ola-kitchens`).
2. В этой папке:
   ```
   git remote add origin https://github.com/<логин>/ola-kitchens.git
   git push -u origin main
   ```
3. Settings → Pages → Source: `Deploy from a branch`, ветка `main`, папка `/ (root)`.
4. После публикации замените `https://ВАШ-ДОМЕН` в `sitemap.xml` и `robots.txt`.
