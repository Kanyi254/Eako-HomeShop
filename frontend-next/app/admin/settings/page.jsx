'use client'

import { useCallback, useEffect, useState } from 'react'
import { Save, Plus } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { PageHeader, Button, Field, Input, Textarea, Spinner, Banner } from '@/components/admin/ui'

const prettify = (key) =>
  key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())

export default function AdminSettingsPage() {
  const [groups, setGroups] = useState([])
  const [values, setValues] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [newKey, setNewKey] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getSettings()
      const grouped = res?.data || {}
      const nextValues = {}
      Object.values(grouped).forEach((items) =>
        items.forEach((item) => {
          nextValues[item.key] = item.value ?? ''
        })
      )
      setGroups(Object.keys(grouped).map((name) => ({ name, items: grouped[name] })))
      setValues(nextValues)
    } catch (err) {
      setError(err?.message || 'Could not load settings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setValue = (key, value) => setValues((prev) => ({ ...prev, [key]: value }))

  const addKey = () => {
    const key = newKey.trim()
    if (!key || key in values) {
      setNewKey('')
      return
    }
    setValues((prev) => ({ ...prev, [key]: '' }))
    setGroups((prev) => [
      ...prev,
      { name: 'general', items: [{ key, value: '', group: 'general' }], isNew: true }
    ])
    setNewKey('')
  }

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await adminApi.updateSettings(values)
      setSuccess('Settings saved.')
    } catch (err) {
      setError(err?.message || 'Could not save settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Site-wide configuration values."
        actions={
          <Button type="submit" form="settings-form" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}
      {success && (
        <Banner variant="success" onClose={() => setSuccess('')}>
          {success}
        </Banner>
      )}

      {loading ? (
        <Spinner label="Loading settings…" />
      ) : (
        <form id="settings-form" onSubmit={save} className="space-y-6">
          {groups.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-muted">
              No settings found. Add your first setting below.
            </p>
          )}

          {groups.map((group) => (
            <section key={group.name} className="rounded-2xl border border-line bg-white p-5">
              <h2 className="mb-4 font-heading text-lg capitalize text-ink">{group.name}</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map((item) => (
                  <Field key={item.key} label={prettify(item.key)} hint={item.key}>
                    <Textarea
                      rows={2}
                      value={values[item.key] ?? ''}
                      onChange={(e) => setValue(item.key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>
            </section>
          ))}

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="mb-4 font-heading text-lg text-ink">Add a setting</h2>
            <div className="flex flex-wrap items-end gap-3">
              <Field label="New key" className="flex-1 min-w-[200px]">
                <Input
                  value={newKey}
                  placeholder="e.g. contact_phone"
                  onChange={(e) => setNewKey(e.target.value)}
                />
              </Field>
              <Button type="button" variant="secondary" onClick={addKey}>
                <Plus size={16} /> Add
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted">
              New keys are saved in the &ldquo;general&rdquo; group when you click Save changes.
            </p>
          </section>
        </form>
      )}
    </div>
  )
}
