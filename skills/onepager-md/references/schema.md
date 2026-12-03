# Sheet JSON

One sheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any other field is an error.

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `name` | yes | 60 chars | The product or company name. |
| `logo` | no | 300 KB | A `.png`, `.jpg`, `.svg` or `.webp` file next to the JSON, an https URL, or a base64 `data:` image. Without one the sheet shows a monogram. |
| `headline` | yes | 90 chars | The one big line. |
| `subhead` | no | 200 chars | One or two sentences under it. |
| `problem` | no | 320 chars | The reader's problem. |
| `solution` | yes | 320 chars | What you do about it. |
| `features` | yes | 3 to 6 items | `{ title (40), text (130), icon? }`. Without `icon` the feature shows its number. |
| `proof` | no | up to 4 items | Only what the user gives. See below. |
| `pricing` | no | up to 3 tiers | `{ name (30), price (24), note? (60), features? (up to 4 lines of 50), featured? }`. |
| `cta` | yes | | `{ label (40), url? }`. The `url` must start with `https://` or `http://`, up to 200 bytes. It becomes the QR code. |
| `contact` | no | | `{ email, phone, web, address }`, each optional. |
| `qr` | no | | `false` leaves the QR code out. `true` needs `cta.url`. |
| `labels` | no | 30 chars each | Section headings: `problem`, `solution`, `features`, `pricing`, `contact`. Built in for en, pt, es, fr, de. |
| `theme` | no | | `saas` (default), `industrial`, `nonprofit`, `editorial`, `startup`. |
| `layout` | no | | `onepager` (default), `leave-behind`, `social`. |
| `paper` | no | | `a4` (default) or `letter`. The social layout ignores it. |
| `lang` | no | | A language tag. Default `en`. `ar`, `he`, `fa`, `ur` run right to left. |

## Proof

Three kinds. Use only what the user gives you.

- `{ "kind": "stat", "value": "4,200", "label": "orders shipped" }`
- `{ "kind": "quote", "text": "...", "by": "Ana Costa", "role": "Owner" }`. `by` is required. A quote with no name fails validation.
- `{ "kind": "fact", "text": "Made in Porto" }`

## Icons

`bolt shield clock chart chat globe lock leaf users star check cloud cube heart target coin truck`. List them with `node "ENGINE" icons`.

## Layouts

- `onepager`: one page. Story, features, proof, pricing, call to action, contact, QR.
- `leave-behind`: two pages. Front: headline, story, proof. Back: features, pricing, contact, QR.
- `social`: a 1200 x 1500 picture. Headline, the solution, the first four features, up to three proof points, call to action, QR. No pricing.

## Fit

The text scales between 112% and 80% of its base size (8 pt body text on paper at 80%). If the page is still too full, the CLI (`fit`, `pdf`, `png`) fails and names the sections to cut.
