import { Link } from 'react-router-dom';
import { htmlToText } from '../utils/htmlToText';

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
                <Link to={`/notes/${note._id}`}>
                    {note.title}
                </Link>
            </h2>

            <p className="note-card-preview">
                {htmlToText(note.content)}
            </p>

            <div className="note-card-footer">
                <time
                    dateTime={note.createdAt}
                    className="note-card-date"
                >
                    {date}
                </time>

                <div>
                    <Link
                        to={`/notes/${note._id}`}
                        className="edit-note-link"
                        aria-label={`Edit note ${note.title}`}
                    >
                        Edit
                    </Link>

                    <button
                        type="button"
                        onClick={() => onDelete(note._id)}
                        disabled={disabled}
                        aria-label={`Delete note ${note.title}`}
                    >
                        {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </article>
    );
}

export default NoteCard;