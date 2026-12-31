import { config, collection, singleton, fields } from '@keystatic/core'

const githubOwner = process.env.NEXT_PUBLIC_GITHUB_OWNER
const githubRepo  = process.env.NEXT_PUBLIC_GITHUB_REPO

export default config({
  storage:
    githubOwner && githubRepo
      ? {
          kind: 'github',
          repo: { owner: githubOwner, name: githubRepo },
        }
      : { kind: 'local' },

  ui: {
    brand: { name: 'Lembert Studio' },
    navigation: {
      'English — Pages': ['homePage', 'gamesPage', 'aboutPage', 'workPage', 'contactPage'],
      'English — Content': ['writings', 'voices', 'workDetailPages', 'library'],
      'Deutsch — Seiten': ['homePageDe', 'gamesPageDe', 'aboutPageDe', 'workPageDe', 'contactPageDe'],
      'Deutsch — Inhalte': ['writingsDe', 'voicesDe', 'workDetailPagesDe', 'libraryDe'],
      'Notes (one stream, EN + DE)': ['notes'],
      'Unlisted pages': ['practitionerGamePage', 'workshopPage', 'apePage'],
    },
  },

  collections: {

    notes: collection({
      label: 'Notes',
      slugField: 'title',
      path: 'content/notes/*',
      format: { contentField: 'body' },
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: 'Title' },
          slug: { label: 'URL slug', description: 'Auto-generated from title. Do not change after publishing.' },
        }),
        date: fields.date({
          label: 'Date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        body: fields.mdx({
          label: 'Body',
          description: 'Short-form. Write in English or German, whichever the thought came in.',
          options: {
            bold: true,
            italic: true,
            heading: false,
            blockquote: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    library: collection({
      label: 'Library',
      slugField: 'title',
      path: 'content/library/*',
      format: { contentField: 'body' },
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: 'Title' },
          slug: { label: 'URL slug', description: 'Auto-generated from title. Do not change after publishing.' },
        }),
        type: fields.select({
          label: 'Type',
          options: [
            { label: 'Workbook', value: 'workbook' },
            { label: 'Guide', value: 'guide' },
            { label: 'Audio', value: 'audio' },
          ],
          defaultValue: 'guide',
        }),
        description: fields.text({
          label: 'Description',
          description: 'One short paragraph, shown in the Library list and on the item page.',
          multiline: true,
          validation: { isRequired: true },
        }),
        file: fields.file({
          label: 'File (PDF or MP3)',
          directory: 'public/library',
          publicPath: '/library/',
          validation: { isRequired: false },
        }),
        date: fields.date({
          label: 'Date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        order: fields.integer({
          label: 'Display order',
          description: 'Lower number = shown first. 1, 2, 3…',
          defaultValue: 99,
          validation: { isRequired: false },
        }),
        body: fields.mdx({
          label: 'Item page text (optional)',
          description: 'Extra context shown on the item page below the description.',
          options: {
            bold: true,
            italic: true,
            heading: [2, 3],
            blockquote: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    libraryDe: collection({
      label: 'Bibliothek (DE)',
      slugField: 'title',
      path: 'content/library-de/*',
      format: { contentField: 'body' },
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: 'Titel' },
          slug: { label: 'URL-Slug', description: 'Automatisch erzeugt. Nach Veröffentlichung nicht ändern.' },
        }),
        type: fields.select({
          label: 'Typ',
          options: [
            { label: 'Workbook', value: 'workbook' },
            { label: 'Guide', value: 'guide' },
            { label: 'Audio', value: 'audio' },
          ],
          defaultValue: 'guide',
        }),
        description: fields.text({
          label: 'Beschreibung',
          description: 'Ein kurzer Absatz, sichtbar in der Bibliothek und auf der Detailseite.',
          multiline: true,
          validation: { isRequired: true },
        }),
        file: fields.file({
          label: 'Datei (PDF oder MP3)',
          directory: 'public/library',
          publicPath: '/library/',
          validation: { isRequired: false },
        }),
        date: fields.date({
          label: 'Datum',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        order: fields.integer({
          label: 'Anzeigereihenfolge',
          description: 'Niedrigere Zahl = wird zuerst angezeigt. 1, 2, 3…',
          defaultValue: 99,
          validation: { isRequired: false },
        }),
        body: fields.mdx({
          label: 'Text der Detailseite (optional)',
          description: 'Zusätzlicher Kontext, unter der Beschreibung angezeigt.',
          options: {
            bold: true,
            italic: true,
            heading: [2, 3],
            blockquote: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    writings: collection({
      label: 'Writings',
      slugField: 'title',
      path: 'content/writings/*',
      format: { contentField: 'body' },
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: 'Title' },
          slug: { label: 'URL slug', description: 'Auto-generated from title. Do not change after publishing.' },
        }),
        date: fields.date({
          label: 'Date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        coverImage: fields.image({
          label: 'Cover image',
          description: 'Shown at the top of the writing and as thumbnail in the index.',
          directory: 'public/images/writings',
          publicPath: '/images/writings/',
          validation: { isRequired: false },
        }),
        body: fields.mdx({
          label: 'Body',
          options: {
            bold: true,
            italic: true,
            heading: [2, 3],
            blockquote: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    workDetailPages: collection({
      label: 'Work — Detail pages',
      slugField: 'title',
      path: 'content/work-pages/*',
      format: { data: 'json' },
      schema: {
        title: fields.slug({
          name: { label: 'Page name' },
          slug: { label: 'Slug (do not change)', description: 'outcome-based-coaching, deep-day, or retreats' },
        }),
        headline: fields.text({ label: 'Headline' }),
        paragraphs: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'Body paragraphs', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        image: fields.image({
          label: 'Header image',
          description: 'Each page gets its own folder — uploads will not overwrite each other.',
          directory: 'public/images/work-pages',
          publicPath: '/images/work-pages/',
          validation: { isRequired: false },
        }),
      },
    }),

    voices: collection({
      label: 'Voices',
      slugField: 'name',
      path: 'content/voices/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({
          name: { label: 'Full name' },
          slug: { label: 'ID', description: 'Auto-generated. Do not change.' },
        }),
        title: fields.text({
          label: 'Role & company',
          description: 'e.g. "Founder & CEO, Acme AG" — leave blank if not needed',
          validation: { isRequired: false },
        }),
        photo: fields.image({
          label: 'Photo',
          description: 'Square photo recommended, minimum 200×200px',
          directory: 'public/images/voices',
          publicPath: '/images/voices/',
          validation: { isRequired: false },
        }),
        quote: fields.text({
          label: 'Quote',
          multiline: true,
          validation: { isRequired: true },
        }),
        highlight: fields.text({
          label: 'Homepage highlight',
          description: 'Short, strong excerpt shown on the homepage. Leave blank to not feature this voice there.',
          multiline: true,
          validation: { isRequired: false },
        }),
        order: fields.integer({
          label: 'Display order',
          description: 'Lower number = shown first. 1, 2, 3…',
          defaultValue: 99,
          validation: { isRequired: false },
        }),
      },
    }),

    writingsDe: collection({
      label: 'Writings (DE)',
      slugField: 'title',
      path: 'content/writings-de/*',
      format: { contentField: 'body' },
      entryLayout: 'form',
      schema: {
        title: fields.slug({
          name: { label: 'Titel' },
          slug: { label: 'URL-Slug', description: 'Wird automatisch aus dem Titel erzeugt. Nach Veröffentlichung nicht ändern.' },
        }),
        date: fields.date({
          label: 'Datum',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        coverImage: fields.image({
          label: 'Titelbild',
          description: 'Wird oben im Beitrag und als Vorschaubild in der Übersicht gezeigt.',
          directory: 'public/images/writings-de',
          publicPath: '/images/writings-de/',
          validation: { isRequired: false },
        }),
        body: fields.mdx({
          label: 'Inhalt',
          options: {
            bold: true,
            italic: true,
            heading: [2, 3],
            blockquote: true,
            link: true,
            divider: true,
          },
        }),
      },
    }),

    workDetailPagesDe: collection({
      label: 'Work — Detailseiten (DE)',
      slugField: 'title',
      path: 'content/work-pages-de/*',
      format: { data: 'json' },
      schema: {
        title: fields.slug({
          name: { label: 'Seitenname' },
          slug: { label: 'Slug (nicht ändern)', description: 'outcome-based-coaching, deep-day oder retreats' },
        }),
        headline: fields.text({ label: 'Überschrift' }),
        paragraphs: fields.array(
          fields.text({ label: 'Absatz', multiline: true }),
          { label: 'Textabsätze', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        image: fields.image({
          label: 'Kopfbild',
          description: 'Jede Seite hat ihren eigenen Ordner — Uploads überschreiben sich nicht gegenseitig.',
          directory: 'public/images/work-pages-de',
          publicPath: '/images/work-pages-de/',
          validation: { isRequired: false },
        }),
      },
    }),

    voicesDe: collection({
      label: 'Stimmen (DE)',
      slugField: 'name',
      path: 'content/voices-de/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({
          name: { label: 'Vollständiger Name' },
          slug: { label: 'ID', description: 'Automatisch erzeugt. Nicht ändern.' },
        }),
        title: fields.text({
          label: 'Rolle & Unternehmen',
          description: 'z.B. "Gründer & CEO, Acme AG" — leer lassen, falls nicht benötigt',
          validation: { isRequired: false },
        }),
        photo: fields.image({
          label: 'Foto',
          description: 'Quadratisches Foto empfohlen, mindestens 200×200px',
          directory: 'public/images/voices-de',
          publicPath: '/images/voices-de/',
          validation: { isRequired: false },
        }),
        quote: fields.text({
          label: 'Zitat',
          multiline: true,
          validation: { isRequired: true },
        }),
        highlight: fields.text({
          label: 'Startseiten-Highlight',
          description: 'Kurzer, starker Auszug für die Startseite. Leer lassen, um diese Stimme dort nicht zu zeigen.',
          multiline: true,
          validation: { isRequired: false },
        }),
        order: fields.integer({
          label: 'Anzeigereihenfolge',
          description: 'Niedrigere Zahl = wird zuerst angezeigt. 1, 2, 3…',
          defaultValue: 99,
          validation: { isRequired: false },
        }),
      },
    }),
  },

  singletons: {

    /**
     * The workshop runs monthly once it works, so the date, the copy and the
     * Zoom link have to be editable without a deploy.
     *
     * Every key in content/workshop.json must appear here. Keystatic writes
     * back only what the schema knows about, so a key left out is deleted the
     * first time this page is saved.
     *
     * The route stays /the-practitioner-game/workshop whatever is in these
     * fields. The ads, the pixel history and anything already shared point
     * there, so the next workshop replaces this content rather than getting
     * an address of its own.
     */
    workshopPage: singleton({
      label: 'Workshop (unlisted)',
      path: 'content/workshop',
      format: { data: 'json' },
      schema: {
        label: fields.text({ label: 'Eyebrow above the title' }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subtitle (italic)' }),
        standfirst: fields.text({ label: 'Standfirst, first line' }),
        standfirstSecond: fields.text({ label: 'Standfirst, second line' }),
        intro: fields.text({ label: 'Intro paragraph', multiline: true }),
        host: fields.text({ label: 'Host line' }),
        details: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            value: fields.text({ label: 'Value' }),
          }),
          {
            label: 'Date, time and place',
            description: 'Change these for each workshop',
            itemLabel: (props) => `${props.fields.label.value}: ${props.fields.value.value}`,
          }
        ),
        registrationUrl: fields.text({
          label: 'Zoom registration link',
          description: 'Every button on the page points here. Replace it for each workshop.',
        }),
        cta: fields.text({ label: 'Button text' }),
        ctaNote: fields.text({ label: 'Note under the button', multiline: true }),
        videoLabel: fields.text({ label: 'Video section label' }),
        videoCaption: fields.text({ label: 'Video caption', multiline: true }),
        videoSrc: fields.text({
          label: 'Video file URL',
          description: 'Clear this and the whole video section disappears',
          validation: { isRequired: false },
        }),
        videoPoster: fields.text({ label: 'Video poster image', validation: { isRequired: false } }),
        exploreLabel: fields.text({ label: 'What we will explore — label' }),
        explore: fields.array(fields.text({ label: 'Item', multiline: true }), {
          label: 'What we will explore',
          itemLabel: (props) => props.value.slice(0, 60) + '…',
        }),
        exploreNote: fields.text({ label: 'Note under the list', multiline: true }),
        forLabel: fields.text({ label: 'Who this is for — label' }),
        forIntro: fields.text({ label: 'Who this is for — intro', multiline: true }),
        for: fields.array(fields.text({ label: 'Criterion', multiline: true }), {
          label: 'Who this is for',
          itemLabel: (props) => props.value.slice(0, 60) + '…',
        }),
        notForNote: fields.text({ label: 'Who this is not for', multiline: true }),
        voices: fields.array(
          fields.object({
            quote: fields.text({ label: 'Quote', multiline: true }),
            name: fields.text({ label: 'Name' }),
            title: fields.text({ label: 'Role', validation: { isRequired: false } }),
            href: fields.text({
              label: 'Link to the full testimonial',
              description: 'For example /voices#felipe-bernardo. Leave blank for no link.',
              validation: { isRequired: false },
            }),
          }),
          {
            label: 'Pull quotes',
            description: 'Three are placed through the page, in this order',
            itemLabel: (props) => props.fields.name.value,
          }
        ),
        voicesCta: fields.text({ label: 'Link text to all voices' }),
        voicesHref: fields.text({ label: 'Link target for all voices' }),
        aboutLabel: fields.text({ label: 'About — label' }),
        aboutName: fields.text({ label: 'About — name' }),
        about: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'About Moritz',
          itemLabel: (props) => props.value.slice(0, 60) + '…',
        }),
        privacyNote: fields.text({ label: 'Privacy note', multiline: true }),
        privacyCta: fields.text({ label: 'Privacy link text' }),
        privacyHref: fields.text({ label: 'Privacy link target' }),
        programLabel: fields.text({ label: 'Program section label' }),
        programTitle: fields.text({ label: 'Program title' }),
        programText: fields.text({ label: 'Program text', multiline: true }),
        programCta: fields.text({ label: 'Program link text' }),
        programHref: fields.text({ label: 'Program link target' }),

        // The page someone reaches after registering.
        registeredLabel: fields.text({ label: 'After registering — label' }),
        registeredTitle: fields.text({ label: 'After registering — title' }),
        registeredBody: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'After registering — body',
          itemLabel: (props) => props.value.slice(0, 60) + '…',
        }),
        calendarCta: fields.text({ label: 'Add to calendar button' }),
        registeredNext: fields.text({ label: 'What to do next', multiline: true }),
        playbookTitle: fields.text({ label: 'Playbook title' }),
        playbookCta: fields.text({ label: 'Playbook link text' }),
        playbookHref: fields.text({ label: 'Playbook link target' }),
      },
    }),

    practitionerGamePage: singleton({
      label: 'The Practitioner Game (unlisted)',
      path: 'content/practitioner-game',
      format: { data: 'json' },
      schema: {
        label: fields.text({ label: 'Label above title' }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        standfirst: fields.text({ label: 'Standfirst (italic)', multiline: true }),
        opening: fields.array(fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'Opening paragraphs', itemLabel: (props) => props.value.slice(0, 60) + '…' }),
        storyLabel: fields.text({ label: 'Story section label' }),
        story: fields.array(fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'Why I run this', itemLabel: (props) => props.value.slice(0, 60) + '…' }),
        gamesLabel: fields.text({ label: 'Games section label' }),
        games: fields.array(
          fields.object({
            title: fields.text({ label: 'Game name' }),
            body: fields.text({ label: 'Description', multiline: true }),
          }),
          { label: 'The games I play', itemLabel: (props) => props.fields.title.value }
        ),
        gamesNote: fields.text({ label: 'Note under the games', multiline: true }),
        whatThisIsLabel: fields.text({ label: 'What this is — label' }),
        whatThisIs: fields.array(fields.text({ label: 'Item', multiline: true }),
          { label: 'What this is', itemLabel: (props) => props.value.slice(0, 60) + '…' }),
        qualificationsLabel: fields.text({ label: 'Qualifications label' }),
        qualifications: fields.array(fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'This is for you if', itemLabel: (props) => props.value.slice(0, 60) + '…' }),
        notForLabel: fields.text({ label: 'Not for you label' }),
        notFor: fields.array(fields.text({ label: 'Item' }),
          { label: 'This is not for you if', itemLabel: (props) => props.value }),
        logisticsLabel: fields.text({ label: 'Logistics label' }),
        logistics: fields.array(fields.text({ label: 'Item' }),
          { label: 'Logistics', itemLabel: (props) => props.value }),
        investmentLabel: fields.text({ label: 'Investment label' }),
        investment: fields.array(fields.text({ label: 'Line' }),
          { label: 'Investment lines', description: 'Leave empty and the whole investment block disappears from the page', itemLabel: (props) => props.value }),
        voicesLabel: fields.text({ label: 'Voices label' }),
        voices: fields.array(
          fields.object({
            quote: fields.text({ label: 'Quote', multiline: true }),
            name: fields.text({ label: 'Name' }),
            title: fields.text({ label: 'Role', validation: { isRequired: false } }),
          }),
          { label: 'What practitioners have said', itemLabel: (props) => props.fields.name.value }
        ),
        closing: fields.text({ label: 'Closing line', multiline: true }),
        details: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            value: fields.text({ label: 'Value' }),
          }),
          { label: 'Detail grid', itemLabel: (props) => props.fields.label.value }
        ),
        ctaButton: fields.text({ label: 'Button text' }),
        email: fields.text({ label: 'Contact email' }),
      },
    }),

    gamesPage: singleton({
      label: 'Games Worth Playing (EN)',
      path: 'content/pages/games',
      format: { data: 'json' },
      schema: {
        label: fields.text({ label: 'Label above title', validation: { isRequired: false } }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        standfirst: fields.text({ label: 'Standfirst (italic)', multiline: true, validation: { isRequired: false } }),
        paragraphs: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'Paragraphs', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
      },
    }),

    gamesPageDe: singleton({
      label: 'Games Worth Playing (DE)',
      path: 'content/pages/games-de',
      format: { data: 'json' },
      schema: {
        label: fields.text({ label: 'Label über dem Titel', validation: { isRequired: false } }),
        title: fields.text({ label: 'Titel', validation: { isRequired: true } }),
        standfirst: fields.text({ label: 'Vorspann (kursiv)', multiline: true, validation: { isRequired: false } }),
        paragraphs: fields.array(
          fields.text({ label: 'Absatz', multiline: true }),
          { label: 'Absätze', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
      },
    }),

    apePage: singleton({
      label: 'An Ape in Infinity (unlisted)',
      path: 'content/pages/ape',
      format: { data: 'json' },
      schema: {
        label: fields.text({ label: 'Label above title', validation: { isRequired: false } }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        standfirst: fields.text({ label: 'Standfirst (italic)', multiline: true, validation: { isRequired: false } }),
        paragraphs: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'Paragraphs', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        linkLabel: fields.text({ label: 'Outbound link label', description: 'Leave both link fields empty to hide the link', validation: { isRequired: false } }),
        linkHref: fields.url({ label: 'Outbound link URL', validation: { isRequired: false } }),
      },
    }),

    homePage: singleton({
      label: 'Home page',
      path: 'content/pages/home',
      format: { data: 'json' },
      schema: {
        studioLine: fields.text({
          label: 'Studio line',
          description: 'Small uppercase line above the headline, e.g. Games Worth Playing',
          validation: { isRequired: false },
        }),
        headlineLines: fields.array(
          fields.text({ label: 'Line' }),
          {
            label: 'Headline lines',
            description: 'Each one breaks onto its own line. Leave empty to use the single headline below.',
            itemLabel: (props) => props.value,
          }
        ),
        workLabel: fields.text({ label: 'Work section label', validation: { isRequired: false } }),
        workParagraphs: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'The work — paragraphs', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        dimensionsLabel: fields.text({ label: 'Dimensions section label', validation: { isRequired: false } }),
        dimensions: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
          }),
          { label: 'Three dimensions', itemLabel: (props) => props.fields.title.value }
        ),
        longGameLabel: fields.text({ label: 'Long game section label', validation: { isRequired: false } }),
        longGame: fields.text({ label: 'The long game', multiline: true, validation: { isRequired: false } }),
        gamesLabel: fields.text({ label: 'Two games section label', validation: { isRequired: false } }),
        gamesIntro: fields.text({ label: 'Two games — intro', multiline: true, validation: { isRequired: false } }),
        games: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
            href: fields.text({ label: 'Links to', description: 'A path on this site, e.g. /work' }),
          }),
          {
            label: 'The two games',
            description: 'Empty this and the whole section disappears from the homepage',
            itemLabel: (props) => props.fields.title.value,
          }
        ),
        practiceLabel: fields.text({ label: 'Practice section label', validation: { isRequired: false } }),
        practiceIntro: fields.text({ label: 'Practice intro', multiline: true, validation: { isRequired: false } }),
        humanNote: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          { label: 'The human note (amber rule)', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        invitation: fields.text({ label: 'Invitation line', multiline: true, validation: { isRequired: false } }),
        invitationCta: fields.text({ label: 'Invitation button', validation: { isRequired: false } }),
        headline: fields.text({
          label: 'Main headline',
          validation: { isRequired: true },
        }),
        subheadline: fields.text({
          label: 'Sub-headline (italic, below headline)',
          validation: { isRequired: true },
        }),
        practiceItems: fields.array(
          fields.text({ label: 'Item' }),
          {
            label: 'Practice items',
            description: 'The three lines listed under PRACTICE',
            itemLabel: (props) => props.value,
          }
        ),
        heroImage: fields.image({
          label: 'Hero image',
          description: 'Landscape photo, at least 1600px wide. Fills the full screen on load.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
        newsletterIntro: fields.text({
          label: 'Newsletter intro text',
          description: 'Shown above the email field in the "Stay close" section',
          multiline: true,
          validation: { isRequired: false },
        }),
        announcementLabel: fields.text({
          label: 'Announcement label',
          description: 'Small amber line above the title, e.g. "New program · 2027"',
          validation: { isRequired: false },
        }),
        announcementTitle: fields.text({
          label: 'Announcement title',
          description: 'Clear this and the whole band disappears from the homepage',
          validation: { isRequired: false },
        }),
        announcementText: fields.text({
          label: 'Announcement text',
          description: 'One line under the title',
          multiline: true,
          validation: { isRequired: false },
        }),
        announcementHref: fields.text({
          label: 'Announcement link',
          description: 'e.g. /creation',
          validation: { isRequired: false },
        }),
      },
    }),

    aboutPage: singleton({
      label: 'About page',
      path: 'content/pages/about',
      format: { data: 'json' },
      schema: {
        paragraphs: fields.array(
          fields.text({ label: 'Paragraph', multiline: true }),
          {
            label: 'Bio paragraphs',
            description: 'Each entry is one paragraph of your bio',
            itemLabel: (props) => props.value.slice(0, 60) + '…',
          }
        ),
        portrait: fields.image({
          label: 'Portrait photo',
          description: 'Portrait orientation recommended, approx 400×500px or larger.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
        experienceLabel: fields.text({ label: 'Coaching experience heading' }),
        experienceIntro: fields.text({
          label: 'Coaching experience',
          description: 'Describe the organisations without naming them',
          multiline: true,
        }),
        functionsLabel: fields.text({ label: 'Functions heading' }),
        functions: fields.array(
          fields.text({ label: 'Function' }),
          { label: 'Functions', itemLabel: (props) => props.value }
        ),
        certificationsLabel: fields.text({ label: 'Certifications heading' }),
        certifications: fields.array(
          fields.text({ label: 'Certification' }),
          { label: 'Certifications', itemLabel: (props) => props.value }
        ),
      },
    }),

    workPage: singleton({
      label: 'Work page',
      path: 'content/pages/work',
      format: { data: 'json' },
      schema: {
        headline: fields.text({
          label: 'Page headline',
          defaultValue: 'Ways to work together',
        }),
        offers: fields.array(
          fields.object({
            title: fields.text({ label: 'Offer title' }),
            body: fields.text({ label: 'Description', multiline: true }),
          }),
          {
            label: 'Offers',
            description: 'The three ways to work together',
            itemLabel: (props) => props.fields.title.value,
          }
        ),
        closing: fields.text({
          label: 'Closing line',
          description: 'Quiet italic line at the bottom',
          defaultValue: 'For pricing and engagement details, please get in touch.',
        }),
        image: fields.image({
          label: 'Header image',
          description: 'Landscape photo. Fills the top of the page like the home hero.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
      },
    }),

    contactPage: singleton({
      label: 'Contact page',
      path: 'content/settings/contact',
      format: { data: 'json' },
      schema: {
        headline: fields.text({ label: 'Headline', defaultValue: 'To begin' }),
        intro: fields.text({
          label: 'Intro text',
          multiline: true,
          defaultValue: 'A first conversation, no charge. Either at the studio in Berneck or by call.',
        }),
        email: fields.text({
          label: 'Contact email',
          defaultValue: 'moritz@lembertstudio.com',
        }),
        formspreeId: fields.text({
          label: 'Formspree form ID',
          description: 'Sign up free at formspree.io → create a form → paste the ID here (e.g. xpzgkqbd)',
          defaultValue: '',
        }),
        questions: fields.array(
          fields.object({
            id: fields.text({ label: 'Field ID (no spaces, e.g. "your_name")' }),
            label: fields.text({ label: 'Question label shown to visitor' }),
            placeholder: fields.text({ label: 'Placeholder text inside the field' }),
            type: fields.select({
              label: 'Field type',
              options: [
                { label: 'Short text', value: 'text' },
                { label: 'Email address', value: 'email' },
                { label: 'Long text (textarea)', value: 'textarea' },
              ],
              defaultValue: 'text',
            }),
            required: fields.checkbox({ label: 'Required field', defaultValue: false }),
          }),
          {
            label: 'Form questions',
            description: 'Add, remove, or reorder the questions in your contact form',
            itemLabel: (props) => props.fields.label.value,
          }
        ),
      },
    }),

    homePageDe: singleton({
      label: 'Home page (DE)',
      path: 'content/pages/home-de',
      format: { data: 'json' },
      schema: {
        studioLine: fields.text({
          label: 'Studio-Zeile',
          description: 'Kleine Grossbuchstaben-Zeile über der Überschrift',
          validation: { isRequired: false },
        }),
        headlineLines: fields.array(
          fields.text({ label: 'Zeile' }),
          {
            label: 'Überschrift, Zeilen',
            description: 'Jede Zeile bricht einzeln um. Leer lassen, um die einzelne Überschrift unten zu nutzen.',
            itemLabel: (props) => props.value,
          }
        ),
        workLabel: fields.text({ label: 'Label Abschnitt Arbeit', validation: { isRequired: false } }),
        workParagraphs: fields.array(
          fields.text({ label: 'Absatz', multiline: true }),
          { label: 'Die Arbeit — Absätze', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        dimensionsLabel: fields.text({ label: 'Label Abschnitt Dimensionen', validation: { isRequired: false } }),
        dimensions: fields.array(
          fields.object({
            title: fields.text({ label: 'Titel' }),
            body: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Drei Dimensionen', itemLabel: (props) => props.fields.title.value }
        ),
        longGameLabel: fields.text({ label: 'Label Abschnitt langes Spiel', validation: { isRequired: false } }),
        longGame: fields.text({ label: 'Das lange Spiel', multiline: true, validation: { isRequired: false } }),
        practiceLabel: fields.text({ label: 'Label Abschnitt Praxis', validation: { isRequired: false } }),
        practiceIntro: fields.text({ label: 'Praxis — Einleitung', multiline: true, validation: { isRequired: false } }),
        humanNote: fields.array(
          fields.text({ label: 'Absatz', multiline: true }),
          { label: 'Die menschliche Note (bernsteinfarbene Linie)', itemLabel: (props) => props.value.slice(0, 60) + '…' }
        ),
        invitation: fields.text({ label: 'Einladungszeile', multiline: true, validation: { isRequired: false } }),
        invitationCta: fields.text({ label: 'Einladungs-Button', validation: { isRequired: false } }),
        headline: fields.text({
          label: 'Haupt-Überschrift',
          validation: { isRequired: true },
        }),
        subheadline: fields.text({
          label: 'Unter-Überschrift (kursiv, unterhalb der Headline)',
          validation: { isRequired: true },
        }),
        practiceItems: fields.array(
          fields.text({ label: 'Eintrag' }),
          {
            label: 'Praxis-Punkte',
            description: 'Die drei Zeilen unter PRAXIS',
            itemLabel: (props) => props.value,
          }
        ),
        heroImage: fields.image({
          label: 'Hero-Bild',
          description: 'Querformat-Foto, mindestens 1600px breit. Füllt beim Laden den gesamten Bildschirm.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
        newsletterIntro: fields.text({
          label: 'Newsletter-Einleitungstext',
          description: 'Wird über dem E-Mail-Feld im Abschnitt "In Verbindung bleiben" angezeigt',
          multiline: true,
          validation: { isRequired: false },
        }),
      },
    }),

    aboutPageDe: singleton({
      label: 'About page (DE)',
      path: 'content/pages/about-de',
      format: { data: 'json' },
      schema: {
        paragraphs: fields.array(
          fields.text({ label: 'Absatz', multiline: true }),
          {
            label: 'Bio-Absätze',
            description: 'Jeder Eintrag ist ein Absatz deiner Biografie',
            itemLabel: (props) => props.value.slice(0, 60) + '…',
          }
        ),
        portrait: fields.image({
          label: 'Portraitfoto',
          description: 'Hochformat empfohlen, ca. 400×500px oder größer.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
        experienceLabel: fields.text({ label: 'Überschrift Coaching-Erfahrung' }),
        experienceIntro: fields.text({
          label: 'Coaching-Erfahrung',
          description: 'Die Organisationen beschreiben, ohne sie zu nennen',
          multiline: true,
        }),
        functionsLabel: fields.text({ label: 'Überschrift Bereiche' }),
        functions: fields.array(
          fields.text({ label: 'Bereich' }),
          { label: 'Bereiche', itemLabel: (props) => props.value }
        ),
        certificationsLabel: fields.text({ label: 'Überschrift Zertifizierungen' }),
        certifications: fields.array(
          fields.text({ label: 'Zertifizierung' }),
          { label: 'Zertifizierungen', itemLabel: (props) => props.value }
        ),
      },
    }),

    workPageDe: singleton({
      label: 'Work page (DE)',
      path: 'content/pages/work-de',
      format: { data: 'json' },
      schema: {
        headline: fields.text({
          label: 'Seitenüberschrift',
          defaultValue: 'Wege der Zusammenarbeit',
        }),
        offers: fields.array(
          fields.object({
            title: fields.text({ label: 'Angebotstitel' }),
            body: fields.text({ label: 'Beschreibung', multiline: true }),
          }),
          {
            label: 'Angebote',
            description: 'Die Wege der Zusammenarbeit',
            itemLabel: (props) => props.fields.title.value,
          }
        ),
        closing: fields.text({
          label: 'Abschlusszeile',
          description: 'Ruhige, kursive Zeile am Ende',
          defaultValue: 'Für Preise und Details zur Zusammenarbeit, melde dich gerne.',
        }),
        image: fields.image({
          label: 'Kopfbild',
          description: 'Querformat-Foto. Füllt den oberen Seitenbereich wie der Home-Hero.',
          directory: 'public/images',
          publicPath: '/images/',
          validation: { isRequired: false },
        }),
      },
    }),

    contactPageDe: singleton({
      label: 'Contact page (DE)',
      path: 'content/settings/contact-de',
      format: { data: 'json' },
      schema: {
        headline: fields.text({ label: 'Überschrift', defaultValue: 'Erster Schritt' }),
        intro: fields.text({
          label: 'Einleitungstext',
          multiline: true,
          defaultValue: 'Ein erstes Gespräch, ohne Kosten. Im Studio in Berneck oder per Anruf.',
        }),
        email: fields.text({
          label: 'Kontakt-E-Mail',
          defaultValue: 'moritz@lembertstudio.com',
        }),
        formspreeId: fields.text({
          label: 'Formspree Formular-ID',
          description: 'Kostenlos registrieren auf formspree.io → Formular erstellen → ID hier einfügen (z.B. xpzgkqbd)',
          defaultValue: '',
        }),
        questions: fields.array(
          fields.object({
            id: fields.text({ label: 'Feld-ID (ohne Leerzeichen, z.B. "ihr_name")' }),
            label: fields.text({ label: 'Fragetext für den Besucher' }),
            placeholder: fields.text({ label: 'Platzhaltertext im Feld' }),
            type: fields.select({
              label: 'Feldtyp',
              options: [
                { label: 'Kurztext', value: 'text' },
                { label: 'E-Mail-Adresse', value: 'email' },
                { label: 'Langtext (Textarea)', value: 'textarea' },
              ],
              defaultValue: 'text',
            }),
            required: fields.checkbox({ label: 'Pflichtfeld', defaultValue: false }),
          }),
          {
            label: 'Formularfragen',
            description: 'Fragen im Kontaktformular hinzufügen, entfernen oder neu ordnen',
            itemLabel: (props) => props.fields.label.value,
          }
        ),
      },
    }),
  },
})
