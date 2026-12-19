import { Link, useParams } from 'react-router'
import { useSectionEditor } from '../../controllers/useSectionEditor.js'
import { useToast } from '../../controllers/useToast.jsx'
import { SECTION_LABELS, sectionCommonFields, sectionForms } from '../../models/forms.js'
import FormFields, { SaveBar } from '../components/FormFields.jsx'
import { Card, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'

export default function SectionEditPage() {
  const { key } = useParams()
  return <SectionEditor key={key} sectionKey={key} />
}

function SectionEditor({ sectionKey: key }) {
  const { section, loading, error, form } = useSectionEditor(key)
  const { push } = useToast()
  if (loading) return <Spinner />
  if (error) return <ErrorNote error={error} />
  if (!section) return <ErrorNote error={{ message: `There is no section called "${key}".` }} />

  const def = sectionForms[key] ?? { content: [], images: [] }
  const onSubmit = (e) => form.submit(e).catch((err) => push(err.message, 'error'))
  return (
    <form onSubmit={onSubmit} noValidate>
      <Link to="/sections" className="text-sm font-semibold text-terra-light">← All sections</Link>
      <PageHeader title={SECTION_LABELS[key] ?? key} />
      <div className="grid gap-6">
        <Card title="Heading and visibility">
          <FormFields fields={sectionCommonFields} form={form} />
        </Card>
        {def.content.length > 0 && (
          <Card title="Text">
            <FormFields fields={def.content} form={form} prefix="content" />
          </Card>
        )}
        {def.images.length > 0 && (
          <Card title="Images" description="Pick from the media library or upload a new file.">
            <FormFields fields={def.images} form={form} prefix="images" />
          </Card>
        )}
        {def.content.length === 0 && (
          <Card title="Items">
            <p className="text-sand">
              This section lists items you manage under <span className="font-semibold text-cream">Content</span> in the menu.
            </p>
          </Card>
        )}
      </div>
      <SaveBar form={form} />
    </form>
  )
}
