import { Theme } from '../theme/theme';
import { escapeXml, slug, versionOf } from './exporter';
import { zip } from './zip';

const CONTENT_TYPES = `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="json" ContentType="application/json"/>
  <Default Extension="md" ContentType="text/markdown"/>
  <Default Extension="vsixmanifest" ContentType="text/xml"/>
</Types>
`;

const manifest = (
  id: string,
  version: string,
  name: string,
) => `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="${id}" Version="${version}" Publisher="themeow"/>
    <DisplayName>${escapeXml(name)}</DisplayName>
    <Description xml:space="preserve">Made with Themeow</Description>
    <Categories>Themes</Categories>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true"/>
  </Assets>
</PackageManifest>
`;

/** Packs a color theme as an extension that contains no code. */
export function vsix(theme: Theme, colorTheme: string, link: string): Uint8Array<ArrayBuffer> {
  const id = `themeow-${slug(theme.name)}`;
  const version = versionOf(new Date());
  const description = {
    name: id,
    displayName: theme.name,
    description: 'Made with Themeow',
    version,
    publisher: 'themeow',
    engines: { vscode: '^1.80.0' },
    categories: ['Themes'],
    contributes: {
      themes: [{ label: theme.name, uiTheme: 'vs-dark', path: './themes/color-theme.json' }],
    },
  };
  return zip({
    'extension.vsixmanifest': manifest(id, version, theme.name),
    '[Content_Types].xml': CONTENT_TYPES,
    'extension/package.json': JSON.stringify(description, null, 2),
    'extension/README.md': `Made with Themeow. [Open the theme](${link}) to change it.\n`,
    'extension/themes/color-theme.json': colorTheme,
  });
}
