export const Msg = ({ text }) => <p className="msg noprint" role="status">{text}</p>;
export const Input = ({ label, name, ...p }) => <label>{label}<input name={name} required {...p} /></label>;
export const Method = () => <label>Method<select name="method">{['Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash'].map(m => <option key={m}>{m}</option>)}</select></label>;
export const Table = ({ head, rows, empty = "No records yet" }) => <div className="card table-card"><div className="table-wrap"><table><tbody>
  <tr>{head.map(h => <th key={h}>{h}</th>)}</tr>
  {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-l={head[j]}>{c}</td>)}</tr>)}
  {!rows.length && <tr className="empty-row"><td colSpan={head.length}>{empty}</td></tr>}
</tbody></table></div></div>;
