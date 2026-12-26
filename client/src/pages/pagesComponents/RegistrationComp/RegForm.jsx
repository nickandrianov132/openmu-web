
const RegForm = ({ children, onSubmit }) => {

    return (
            <form className="reg_form" onSubmit={onSubmit}>
                {children}
            </form>
    );
}
export default RegForm;

