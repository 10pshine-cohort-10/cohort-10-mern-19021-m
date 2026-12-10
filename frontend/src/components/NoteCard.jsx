function NoteCard({ note, onDelete, deleting, disabled }) {
    const date = new Date(note.createdAt).toLocaleDateString(
        'en-US',
        {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }
    );

    return (
        <article className="note-card">
            <h2 className="note-card-title">
                {note.title}
            </h2>

            <p className="note-card-preview">
                {note.content}
            </p>

            <div className="note-card-footer">
                <time
                    dateTime={note.createdAt}
                    className="note-card-date"
                >
                    {date}
                </time>

                <button
                    type="button"
                    onClick={() => onDelete(note._id)}
                    disabled={disabled}
                    aria-label={`Delete note ${note.title}`}
                >
                    {deleting ? 'Deleting...' : 'Delete'}
                </button>
            </div>
        </article>
    );
}

export default NoteCard;