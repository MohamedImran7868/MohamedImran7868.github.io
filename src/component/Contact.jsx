import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { FaLinkedin } from "react-icons/fa";
import { FaGithub } from "react-icons/fa";
import emailjs from '@emailjs/browser' 

function Contact(){
    const [status, setStatus] = useState('idle');
    const isSending = status === 'sending';

    const sendEmail = async (e) => {
        e.preventDefault();
        if (isSending) return;

        const form = e.currentTarget;
        setStatus('sending');

        try {
            await emailjs.sendForm('service_t8aoi7x', 'template_8hm7fjv', form, 'LKz3fqE9oYlqBSyKn');
            form.reset();
            setStatus('sent');
        } catch (error) {
            console.error('Contact form failed to send', error);
            setStatus('failed');
        }
    }

    return(
        <>
        <Header/>
        <div className="contact-container">
            <div className="right">
                <div className="top-right">
                    <h1 className="connect">Connect With Me!</h1>
                </div>
                <div className="bottom-right">
                    <p>Other:</p> 
                    <a href="https://www.linkedin.com/in/mohamed-imran-9b618a2a7/" target="_blank" rel="noopener noreferrer"><FaLinkedin className="home-icon" size={50}/></a>
                    <a href="https://github.com/MohamedImran7868/" target="_blank" rel="noopener noreferrer"><FaGithub className="github-icon" size={50}/></a>
                </div>
            </div>
            <div className="Left">
                <p>Email:</p>
                <form className="form" onSubmit={sendEmail}>
                    <input type="text" placeholder="Your name" name="name" className="input" readOnly={isSending} required/>
                    <input type="email" placeholder="Your email" className="input" name="email" readOnly={isSending} required/>
                    <textarea placeholder="Message" className="textarea"  name="message" readOnly={isSending} required></textarea>
                    <button type="submit" className="submit-btn" disabled={isSending}>{isSending ? 'Sending...' : 'Send'}</button>
                    <div className="form-status" aria-live="polite">
                        {status === 'sent' && (
                            <span className="form-success">Your message was sent. Thank you!</span>
                        )}
                        {status === 'failed' && (
                            <span className="form-error">Your message was not sent. Your text is still here, so please try again, or reach me on LinkedIn.</span>
                        )}
                    </div>
                </form>
            </div>
        </div>
        <Footer/>
        </>
    );
}

export default Contact;