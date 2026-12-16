import { useEffect } from 'react';
import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

function RichTextEditor({ initialContent = '', onChange, disabled = false }) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: initialContent,
        editable: !disabled,
        editorProps: {
            attributes: {
                'aria-label': 'Note content',
            },
        },
        onUpdate: ({ editor }) => {
            onChange?.(editor.getHTML());
        },
    });

    const activeState = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive('bold') ?? false,
            italic: editor?.isActive('italic') ?? false,
            heading: editor?.isActive('heading', { level: 2 }) ?? false,
            bulletList: editor?.isActive('bulletList') ?? false,
        }),
    });


    useEffect(() => {
        if (editor) {
            editor.setEditable(!disabled, false);
        }
    }, [editor, disabled]);

    if (!editor) {
        return null;
    }

    return (
        <div className="rich-text-editor">
            <div className="editor-toolbar">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    disabled={disabled}
                    aria-label="Bold"
                    aria-pressed={activeState?.bold ?? false}
                    className={activeState?.bold ? 'is-active' : ''}
                >
                    Bold
                </button>

                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    disabled={disabled}
                    aria-label="Italic"
                    aria-pressed={activeState?.italic ?? false}
                    className={activeState?.italic ? 'is-active' : ''}
                >
                    Italic
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    disabled={disabled}
                    aria-label="Heading"
                    aria-pressed={activeState?.heading ?? false}
                    className={activeState?.heading ? 'is-active' : ''}
                >
                    Heading
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    disabled={disabled}
                    aria-label="Bullet List"
                    aria-pressed={activeState?.bulletList ?? false}
                    className={activeState?.bulletList ? 'is-active' : ''}
                >
                    Bullet List
                </button>
            </div>

            <EditorContent editor={editor} />
        </div>
    );
}

export default RichTextEditor;