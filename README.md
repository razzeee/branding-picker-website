# AppStream branding picker

Choose a background color for each theme, preview your app icon on both, and
copy the `<branding>` element into your AppStream metainfo file.

## Pick colors for an app

1. Enter a Flathub URL or app ID such as `org.gnome.Loupe` and select **Load**.
   To use a local icon, click **Upload or drop an image** or drop a file on
   the button. Choose an image your browser can display, such as a PNG or
   SVG, up to 10 MB. Local images stay in your browser.
2. Compare the light and dark previews. Select a swatch under either preview
   to try a different background. Select the pencil beside the hex value to
   enter a color or adjust lightness, chroma and hue.
3. If the app already publishes colors, select **Use Flathub colors** to
   compare them with the suggestions. **Use recommended** restores both
   suggestions. Both actions replace manual theme selections and keep
   your edits to the icon palette.
4. Select **Copy XML**. In your `.metainfo.xml` file, paste the result inside
   `<component>`. If you already have a `<branding>` element, update its
   colors instead of adding a second one.

```xml
<branding>
  <color type="primary" scheme_preference="light">#ced1ff</color>
  <color type="primary" scheme_preference="dark">#262354</color>
</branding>
```

Each combination of color type and scheme can appear only once. See the
[AppStream branding specification](https://www.freedesktop.org/software/appstream/docs/chap-Metadata.html#tag-branding).

## How the picker recommends colors

The default **Balanced palette** combines common colors with light and dark
accents. Try **Histogram** if the icon has many similar shades or **Saturated
colors** if a small accent gets lost. Changing the extraction method resets
both selections and any palette edits.

The picker compares the swatches and lighter and darker shades of each.
That means a recommended hex value can differ from every pixel in the icon.
It favors backgrounds with at least 7:1 contrast for the preview text and
3:1 average contrast against the sampled icon pixels.

The WCAG grade applies to the black or white text in the preview. Only the
background colors go into the XML. Check the edges of the icon yourself:
a high average can hide a detail that disappears into the background.

## Run locally

Use Node.js 20.9 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) to try the example icon, or
[load Image Viewer from Flathub](http://localhost:3000/?app=org.gnome.Loupe).
The `app` parameter shares the source app. It does not save edits.

Run `npm test` for the color tests and `npm run lint` for ESLint.
For a production server, run `npm run build` followed by `npm start`.

## License

MIT
