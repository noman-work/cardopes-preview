# Plan for the WordPress and WooCommerce theme

Not built yet. The preview was made so that these steps are simple.

| Preview | Theme |
|---|---|
| `src/lib/layout.mjs` | `header.php`, `footer.php`, template parts |
| `src/lib/home.mjs` | `front-page.php` |
| `src/lib/shop.mjs` | `archive-product.php`, `taxonomy-product_tag.php` for makes, page template for landing pages |
| `src/lib/product.mjs` | `single-product.php` with WooCommerce hooks kept |
| `card()` | `content-product.php` |
| Cart and checkout | WooCommerce cart and checkout, styled only |
| `src/data/site.json` | Theme settings |

1. **Makes:** they are product tags today. Keep the /product-tag/ addresses. Add a tag field for the group (car, motorcycle, wheel, tire).
2. **Finish and material:** the preview reads these from product names. Save them as WooCommerce attributes, then filters work in the database.
3. **The set for each make:** `src/data/make-sets.json` lists the product used for each type. Save it as a tag field. Cutouts go in the media library as a product field.
4. **Details table:** save as attributes. `research/products.csv` has the values.
5. **Your make:** keep it in the browser. Do not change the page on the server, so page caching still works.
6. **Filters and search:** the preview loads a small list of 854 products. In the theme, use database filters and real /page/2/ addresses.
7. **Redirect with 301:** /home-2/ and /cardopes/ to the home page, /product-tag/misubishi/ to /product-tag/mitsubishi/.
8. **Remove** the `noindex` line from the preview header.
9. **Theme header details:** use the standard Abdullah Al Noman author details.
