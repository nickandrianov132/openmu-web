const RegInput = ({ name, regExp, placeholder, regTip, regTipErr, register, errors }) => {
    const error = errors[name];

    return (
        <div className="reg_input_row_div">
            <div className="reg_pre_input_div">
                <p className="p_reg_pre_input">{`${name}:`}</p>
            </div>
            <div className="reg_input_div">
                <input
                    className={error ? "reg_input_error" : "reg_input"}
                    type="text"
                    placeholder={placeholder}
                    {...register(name, {
                        required: regTipErr,
                        pattern: regExp ? { value: regExp, message: regTipErr } : undefined,
                    })}
                />
                {error && <p className="p_warn">{error.message}</p>}
            </div>
            <div className="reg_tip_div">
                <p className="p_reg_input_tip">{regTip}</p>
            </div>
        </div>
    );
}

export default RegInput;
