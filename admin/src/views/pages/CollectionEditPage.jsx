import { Link, useNavigate, useParams } from 'react-router'
import { useItemEditor } from '../../controllers/useItemEditor.js'
import { useToast } from '../../controllers/useToast.jsx'
import { collections } from '../../models/forms.js'
import FormFields, { SaveBar } from '../components/FormFields.jsx'
import { Card, ErrorNote, PageHeader, Spinner } from '../components/ui.jsx'

export default function CollectionEditPage() {
  const { name, id } = useParams()
  const def = collections[name]
  if (!def) return <ErrorNote error={{ message: `Unknown list "${name}".` }} />
  return <Editor key={`${name}/${id}`} name={name} id={id} def={def} />
}

function Editor({ name, id, def }) {
  const navigate = useNavigate()
  const { push } = useToast()
  const { isNew, loading, error, form } = useItemEditor(def, id)
  if (loading) return <Spinner />
  if (error) return <ErrorNote error={error} />

  const onSubmit = async (e) => {
    try {
      const res = await form.submit(e)
      if (res.ok && isNew) navigate(`/collections/${name}/${res.result.id}`, { replace: true })
    } catch (err) {
      push(err.message, 'error')
    }
  }
  return (
    <form onSubmit={onSubmit} noValidate>
      <Link to={`/collections/${name}`} className="text-sm font-semibold text-terra-light">← {def.label}</Link>
      <PageHeader title={isNew ? `New ${def.singular}` : def.title(form.values ?? {}) || `Edit ${def.singular}`} />
      <Card>
        <FormFields fields={def.fields} form={form} />
      </Card>
      <SaveBar form={form} label={isNew ? `Create ${def.singular}` : 'Save changes'} />
    </form>
  )
}
