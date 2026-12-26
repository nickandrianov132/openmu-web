import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import RegForm from "./pagesComponents/RegistrationComp/RegForm";
import RegInput from "./pagesComponents/RegistrationComp/RegInput";
import { useRegistrationMutation } from "../services/registrationApi";
import { REGISTRATION_SUCCESS } from "../utils/constants";
import { setToken } from "../store/slices/authSlice";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import Spinner from "../components/Spinner";

const Registration = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [registration, { error, isError, isSuccess, isLoading, data }] = useRegistrationMutation();
    const [isRules, setIsRules] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        mode: "onBlur",
        defaultValues: {
            loginName: "",
            password: "",
            email: "",
            securityCode: "",
        },
    });

    const loginRegexp = /^[a-zA-Z0-9]{3,10}$/;
    const passRegexp = /^[a-zA-Z0-9]{4,20}$/;
    const securityCodeRegexp = /^[a-zA-Z0-9]{7}$/;

    const onSubmit = async (data) => {
        try {
            await registration(data).unwrap();
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if (isSuccess) {
            if (data && data.token) {
                dispatch(setToken(data.token));
            }
            navigate(REGISTRATION_SUCCESS);
            setIsRules(false);
        }
    }, [isSuccess, data, dispatch, navigate]);

    function checkRegBtn() {
        return isRules && !errors.loginName && !errors.password && !errors.email && !errors.securityCode;
    }

    return (
        <>
        {isLoading ? (
            <Spinner />
        ) : (
            <div className='registration_container'>
                <RegForm onSubmit={handleSubmit(onSubmit)}>
                    <RegInput
                        name='loginName'
                        regExp={loginRegexp}
                        placeholder='login...'
                        regTip='- only (a-zA-Z0-9), 3-10 symbols'
                        regTipErr='*incorrect login!'
                        register={register}
                        errors={errors}
                    />
                    <RegInput
                        name='password'
                        regExp={passRegexp}
                        placeholder='password...'
                        regTip='- 4-20 symbols'
                        regTipErr='*incorrect password!'
                        register={register}
                        errors={errors}
                    />
                    <RegInput
                        name='email'
                        regExp={/^[^\s@]+@[^\s@]+\.[^\s@]+$/}
                        placeholder='e-mail...'
                        regTip='- standard e-mail'
                        regTipErr='*incorrect e-mail!'
                        register={register}
                        errors={errors}
                    />
                    <RegInput
                        name='securityCode'
                        regExp={securityCodeRegexp}
                        placeholder='security code...'
                        regTip='- exactly 7 symbols (a-zA-Z0-9)'
                        regTipErr='*incorrect security code!'
                        register={register}
                        errors={errors}
                    />
                    <div className="rules_wrapper">
                        <label className="custom_rules_checkbox">
                            <input
                                className="input_rules"
                                type="checkbox"
                                checked={isRules}
                                onChange={() => setIsRules((state) => !state)}
                            />
                            <span className="checkmark_rules"></span>
                        </label>
                        <label className="rules_label">I have read and agree to the server <a href="https://www.mu-void.com/rules" target="_blank" className="rules_a">rules</a></label>
                    </div>
                    <div className="reg_btn_div">
                        <div className="reg_error_div">
                            {isError && <p>{error?.data?.message}</p>}
                        </div>
                        {checkRegBtn() ?
                            <button
                                type="submit"
                                className="reg_btn"
                            >Registration</button>
                            :
                            <button
                                disabled={true}
                                className="reg_btn_disable"
                            >Registration</button>
                        }
                    </div>
                </RegForm>
            </div>
        )}
        </>
    );
}

export default Registration;
