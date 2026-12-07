import type { FieldError } from 'react-hook-form'
import TextAlign from '@tiptap/extension-text-align'
import { Color, TextStyle } from '@tiptap/extension-text-style'
import type { Editor } from '@tiptap/react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  type LucideIcon,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'

const DEFAULT_TEXT_COLOR = '#111827'

interface ToolbarButtonProps {
  label: string
  icon: LucideIcon
  active?: boolean
  disabled?: boolean
  onClick: () => void
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  label,
  icon: Icon,
  active = false,
  disabled = false,
  onClick,
}) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className={`inline-flex h-8 w-8 items-center justify-center rounded text-gray-700 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-40 ${
      active ? 'bg-primary-100 text-primary-800' : ''
    }`}
  >
    <Icon className="h-4 w-4" aria-hidden="true" />
  </button>
)

const Divider: React.FC = () => (
  <span className="mx-1 h-5 w-px bg-gray-300" aria-hidden="true" />
)

interface ToolbarProps {
  editor: Editor
  variables: readonly string[]
}

const Toolbar: React.FC<ToolbarProps> = ({ editor, variables }) => {
  const { t } = useAppTranslation()

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      underline: current.isActive('underline'),
      strike: current.isActive('strike'),
      heading: current.isActive('heading', { level: 2 }),
      bulletList: current.isActive('bulletList'),
      orderedList: current.isActive('orderedList'),
      blockquote: current.isActive('blockquote'),
      link: current.isActive('link'),
      alignLeft: current.isActive({ textAlign: 'left' }),
      alignCenter: current.isActive({ textAlign: 'center' }),
      alignRight: current.isActive({ textAlign: 'right' }),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
      color:
        (current.getAttributes('textStyle') as { color?: string }).color ??
        DEFAULT_TEXT_COLOR,
    }),
  })

  const prefix = 'admin.richText.toolbar'
  const chain = () => editor.chain().focus()

  const handleLink = () => {
    const previous = editor.getAttributes('link') as { href?: string }
    const url = window.prompt(t('admin.richText.linkPrompt'), previous.href)
    if (url === null) return
    if (url.trim() === '') {
      chain().extendMarkRange('link').unsetLink().run()
      return
    }
    chain().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  return (
    <div
      role="toolbar"
      aria-label={t('admin.richText.toolbarLabel')}
      className="flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-gray-300 bg-gray-50 p-1.5"
    >
      <ToolbarButton
        label={t(`${prefix}.bold`)}
        icon={Bold}
        active={state.bold}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.italic`)}
        icon={Italic}
        active={state.italic}
        onClick={() => chain().toggleItalic().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.underline`)}
        icon={UnderlineIcon}
        active={state.underline}
        onClick={() => chain().toggleUnderline().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.strike`)}
        icon={Strikethrough}
        active={state.strike}
        onClick={() => chain().toggleStrike().run()}
      />
      <label
        title={t(`${prefix}.color`)}
        className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded hover:bg-gray-200 focus-within:ring-2 focus-within:ring-primary-500"
      >
        <span className="sr-only">{t(`${prefix}.color`)}</span>
        <span
          className="h-4 w-4 rounded-full border border-gray-400"
          style={{ backgroundColor: state.color }}
          aria-hidden="true"
        />
        <input
          type="color"
          value={state.color}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          onChange={(event) => {
            chain().setColor(event.target.value).run()
          }}
        />
      </label>
      <Divider />
      <ToolbarButton
        label={t(`${prefix}.heading`)}
        icon={Heading2}
        active={state.heading}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        label={t(`${prefix}.bulletList`)}
        icon={List}
        active={state.bulletList}
        onClick={() => chain().toggleBulletList().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.orderedList`)}
        icon={ListOrdered}
        active={state.orderedList}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.blockquote`)}
        icon={Quote}
        active={state.blockquote}
        onClick={() => chain().toggleBlockquote().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.horizontalRule`)}
        icon={Minus}
        onClick={() => chain().setHorizontalRule().run()}
      />
      <Divider />
      <ToolbarButton
        label={t(`${prefix}.alignLeft`)}
        icon={AlignLeft}
        active={state.alignLeft}
        onClick={() => chain().setTextAlign('left').run()}
      />
      <ToolbarButton
        label={t(`${prefix}.alignCenter`)}
        icon={AlignCenter}
        active={state.alignCenter}
        onClick={() => chain().setTextAlign('center').run()}
      />
      <ToolbarButton
        label={t(`${prefix}.alignRight`)}
        icon={AlignRight}
        active={state.alignRight}
        onClick={() => chain().setTextAlign('right').run()}
      />
      <Divider />
      <ToolbarButton
        label={t(`${prefix}.link`)}
        icon={Link2}
        active={state.link}
        onClick={handleLink}
      />
      <ToolbarButton
        label={t(`${prefix}.unlink`)}
        icon={Unlink}
        disabled={!state.link}
        onClick={() => chain().extendMarkRange('link').unsetLink().run()}
      />
      <Divider />
      <ToolbarButton
        label={t(`${prefix}.undo`)}
        icon={Undo2}
        disabled={!state.canUndo}
        onClick={() => chain().undo().run()}
      />
      <ToolbarButton
        label={t(`${prefix}.redo`)}
        icon={Redo2}
        disabled={!state.canRedo}
        onClick={() => chain().redo().run()}
      />
      {variables.length > 0 && (
        <select
          aria-label={t('admin.richText.insertVariable')}
          value=""
          className="ml-auto h-8 rounded border border-gray-300 bg-white px-2 text-sm text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          onChange={(event) => {
            if (event.target.value) {
              chain().insertContent(`{{${event.target.value}}}`).run()
            }
          }}
        >
          <option value="">{t('admin.richText.insertVariable')}</option>
          {variables.map((name) => (
            <option key={name} value={name}>
              {`{{${name}}}`}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

interface FormRichTextProps {
  label?: string
  /** HTML string */
  value: string
  onChange: (html: string) => void
  onBlur?: () => void
  error?: FieldError | undefined
  helperText?: string
  id?: string
  /** `{{name}}` placeholders offered in the "Insert variable" menu */
  variables?: readonly string[]
}

/**
 * Rich text (HTML) field for styled content such as emails. Controlled:
 * wrap it in a react-hook-form `Controller`. Content is loaded once, so
 * remount it (change its `key`) when the record changes.
 */
const FormRichText: React.FC<FormRichTextProps> = ({
  label,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  id = 'rich-text',
  variables = [],
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      TextStyle,
      Color,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: value,
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-invalid': error ? 'true' : 'false',
        ...(label ? { 'aria-label': label } : {}),
        class: 'rich-text-content min-h-60 px-4 py-3 focus:outline-none',
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML())
    },
    onBlur: () => {
      onBlur?.()
    },
  })

  return (
    <div className="form-rich-text mb-4 w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      <div
        className={`rounded-lg border bg-white focus-within:ring-1 ${
          error
            ? 'border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-500'
            : 'border-gray-300 focus-within:border-primary-500 focus-within:ring-primary-500'
        }`}
      >
        <Toolbar editor={editor} variables={variables} />
        <EditorContent editor={editor} />
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger-600" role="alert">
          {error.message}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}

export default FormRichText
