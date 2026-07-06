import { useState } from 'react'
import { Check, Pencil, Plus, Settings, Trash2, X } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api-client'
import type { Persona } from '@/lib/types'

export function PersonaManagerDialog({
    personas,
    onChanged,
}: {
    personas: Persona[]
    onChanged: () => Promise<void>
}) {
    const [open, setOpen] = useState(false)
    const [adding, setAdding] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

    const defaults = personas.filter((p) => p.is_default)
    const own = personas.filter((p) => !p.is_default)

    async function handleCreate(name: string, desc: string, systemPrompt: string) {
        await api.personas.create({ name, description: desc, system_prompt: systemPrompt })
        setAdding(false)
        await onChanged()
    }

    async function handleUpdate(id: string, name: string, desc: string, systemPrompt: string) {
        await api.personas.update(id, { name, description: desc, system_prompt: systemPrompt })
        setEditingId(null)
        await onChanged()
    }

    async function handleDelete(id: string) {
        await api.personas.remove(id)
        setConfirmDeleteId(null)
        await onChanged()
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] text-[#6B6875] hover:bg-[#F5F5F7]">
                        <Settings size={14} />
                        Manage personas
                    </button>
                }
            />

            <DialogContent className="min-w-120">
                <DialogHeader>
                    <DialogTitle className="text-[16px]">Manage personas</DialogTitle>
                </DialogHeader>

                <div className="flex max-h-105 flex-col gap-4 overflow-y-auto pr-1">
                    <div>
                        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-[#9C99A8]">
                            Default
                        </p>
                        <div className="flex flex-col gap-1.5">
                            {defaults.map((p) => (
                                <div key={p.id} className="rounded-md border border-[#E7E6EA] px-3 py-2">
                                    <p className="text-[13px] font-medium text-[#3A3745]">{p.name}</p>
                                    <p className="line-clamp-2 text-[12px] text-[#9C99A8]">{p.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-[#9C99A8]">
                            Yours
                        </p>
                        <div className="flex flex-col gap-2">
                            {own.map((p) =>
                                editingId === p.id ? (
                                    <PersonaForm
                                        key={p.id}
                                        initialName={p.name}
                                        initialDescription={p.description}
                                        initialSystemPrompt={p.system_prompt}
                                        autoFocus
                                        onCancel={() => setEditingId(null)}
                                        onSave={(name, desc, prompt) => handleUpdate(p.id, name, desc, prompt)}
                                    />
                                ) : (
                                    <div
                                        key={p.id}
                                        className="group flex items-start justify-between rounded-md border border-[#E7E6EA] px-3 py-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-[13px] font-medium text-[#3A3745]">{p.name}</p>
                                            <p className="line-clamp-2 text-[12px] text-[#9C99A8]">
                                                {p.description}
                                            </p>
                                        </div>

                                        {confirmDeleteId === p.id ? (
                                            <div className="flex shrink-0 items-center gap-1 pl-2">
                                                <button
                                                    onClick={() => handleDelete(p.id)}
                                                    className="rounded p-1 text-[#B3261E] hover:bg-[#FDEDE9]"
                                                    title="Confirm delete"
                                                >
                                                    <Check size={13} />
                                                </button>
                                                <button
                                                    onClick={() => setConfirmDeleteId(null)}
                                                    className="rounded p-1 text-[#9C99A8] hover:bg-[#F0EFF3]"
                                                    title="Cancel"
                                                >
                                                    <X size={13} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex shrink-0 items-center gap-0.5 pl-2 opacity-0 transition-opacity group-hover:opacity-100">
                                                <button
                                                    onClick={() => setEditingId(p.id)}
                                                    className="rounded p-1 text-[#9C99A8] hover:bg-[#F0EFF3] hover:text-[#3A3745]"
                                                    title="Edit persona"
                                                >
                                                    <Pencil size={12.5} />
                                                </button>
                                                <button
                                                    onClick={() => setConfirmDeleteId(p.id)}
                                                    className="rounded p-1 text-[#9C99A8] hover:bg-[#FDEDE9] hover:text-[#B3261E]"
                                                    title="Delete persona"
                                                >
                                                    <Trash2 size={12.5} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ),
                            )}

                            {own.length === 0 && !adding && (
                                <p className="text-[12.5px] text-[#9C99A8]">
                                    You haven't created any personas yet.
                                </p>
                            )}

                            {adding ? (
                                <PersonaForm
                                    autoFocus
                                    onCancel={() => setAdding(false)}
                                    onSave={handleCreate}
                                />
                            ) : (
                                <button
                                    onClick={() => setAdding(true)}
                                    className="flex items-center gap-2 self-start rounded-md px-2 py-1.5 text-[13px] text-[#6E5BFF] hover:bg-[#F3F1FF]"
                                >
                                    <Plus size={14} />
                                    Add persona
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

function PersonaForm({
    initialName = '',
    initialDescription = '',
    initialSystemPrompt = '',
    autoFocus,
    onSave,
    onCancel,
}: {
    initialName?: string
    initialDescription?: string
    initialSystemPrompt?: string
    autoFocus?: boolean
    onSave: (name: string, desc: string, systemPrompt: string) => void
    onCancel: () => void
}) {
    const [name, setName] = useState(initialName)
    const [desc, setDesc] = useState(initialDescription)
    const [systemPrompt, setSystemPrompt] = useState(initialSystemPrompt)

    return (
        <div className="flex flex-col gap-2 rounded-md border border-[#E7E6EA] bg-[#FAFAFA] p-3">
            <Input
                autoFocus={autoFocus}
                placeholder="Persona name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-8 text-[13px]"
            />
            <Input
                autoFocus={autoFocus}
                placeholder="Persona Description"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="h-8 text-[13px]"
            />
            <Textarea
                placeholder="System prompt — how should this persona behave?"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="min-h-20 text-[13px] resize-none"
            />
            <div className="flex justify-end gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    className="h-7 px-2 text-[12.5px]"
                    onClick={onCancel}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    className="h-7 bg-[#6E5BFF] px-2.5 text-[12.5px] text-white hover:bg-[#5D4CE0]"
                    disabled={!name.trim() || !systemPrompt.trim()}
                    onClick={() => onSave(name.trim(), desc.trim(), systemPrompt.trim())}
                >
                    Save
                </Button>
            </div>
        </div>
    )
}