import Icon from '../Icons';
import styles from '../../styles/Flat.module.css';

/* The paper every object's card is printed on. side: which edge it sits on when the screen is wide
   (match the object's view.card). On phones it is always a sheet at the bottom. */
export default function Card({ title, side = 'right', close, children, className = '' }) {
  return (
    <aside className={`tone-bone ${styles.card} ${className}`} data-side={side} role="dialog" aria-label={title}>
      <div className={styles.cardHead}>
        <h2 className="display">{title}</h2>
        <button type="button" onClick={close} aria-label={`Close ${title}`}><Icon name="close" size={18} /></button>
      </div>
      <div className={styles.cardBody}>{children}</div>
    </aside>
  );
}
