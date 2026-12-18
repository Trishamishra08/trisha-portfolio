import { useSettingsController } from '../../controllers/useSettingsController.js'
import { useToast } from '../../controllers/useToast.jsx'
import { settingsForm } from '../../models/forms.js'
import FormFields, { SaveBar } from '../components/FormFields.jsx'
import { Card, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'

export default function SettingsPage() {
  const { loading, error, form } = useSettingsController()
  const { push } = useToast()
  if (loading) return <Spinner />
  if (error) return <ErrorNote error={error} />

  const onSubmit = (e) => form.submit(e).catch((err) => push(err.message, 'error'))
  return (
    <form onSubmit={onSubmit} noValidate>
      <PageHeader title="Site settings" description="Your name, links, résumé, and what search engines and link previews show." />
      <div className="grid gap-6">
        {settingsForm.map((group) => (
          <Card key={group.title} title={group.title}>
            <FormFields fields={group.fields} form={form} />
          </Card>
        ))}
      </div>
      <SaveBar form={form} />
    </form>
  )
}
