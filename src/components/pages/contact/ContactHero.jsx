import React, { useState, useEffect } from 'react';
import { ChevronRight, MapPin, Mail, Phone, Send, User, MessageSquare, Globe, ChevronDown } from 'lucide-react';
import SocialLinks from '../../common/SocialLinks';
import useSiteDetails from '../../../hooks/useSiteDetails';
import { telLink } from '../../../utils/siteDetails';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../../store/slices/uiSlice';
import contactInquiryService from '../../../services/contactInquiryService';
import emailNotificationService from '../../../services/emailNotificationService';
import { validatePhoneNumber, getPhoneInputAttributes, COUNTRY_CODES, formatCompletePhoneNumber } from '../../../utils/phoneValidation';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/contact';

const ContactHero = ({ preview }) => {
  const t = useSection(WORDS, 'hero', preview);
  const dispatch = useDispatch();
  const site = useSiteDetails();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    countryCode: 'GH',
    phone: '',
    inquiryType: '',
    message: ''
  });

  const [isVisible, setIsVisible] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation - Required fields
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
      dispatch(addNotification({
        message: 'Please fill in all required fields',
        type: 'warning'
      }));
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      dispatch(addNotification({
        message: 'Please enter a valid email address',
        type: 'warning'
      }));
      return;
    }

    // Full Name validation - only letters, spaces, hyphens, apostrophes
    const nameRegex = /^[a-zA-Z\s\-']+$/;
    if (!nameRegex.test(formData.fullName.trim())) {
      dispatch(addNotification({
        message: 'Full name can only contain letters, spaces, hyphens, and apostrophes',
        type: 'warning'
      }));
      return;
    }

    // Phone validation - REQUIRED
    if (!formData.phone.trim()) {
      dispatch(addNotification({
        message: 'Phone number is required',
        type: 'warning'
      }));
      return;
    }

    const phoneValidation = validatePhoneNumber(formData.phone);
    if (!phoneValidation.isValid) {
      dispatch(addNotification({
        message: phoneValidation.error,
        type: 'warning'
      }));
      return;
    }

    // Message validation - min 10 characters
    if (formData.message.trim().length < 10) {
      dispatch(addNotification({
        message: 'Message must be at least 10 characters long',
        type: 'warning'
      }));
      return;
    }

    setIsSubmitting(true);
    try {
      // Submit inquiry to backend
      const inquiry = await contactInquiryService.submitInquiry({
        name: formData.fullName,
        email: formData.email,
        phone: formatCompletePhoneNumber(formData.countryCode, formData.phone),
        subject: formData.inquiryType || 'General Inquiry',
        message: formData.message
      });

      // Send confirmation email to user
      try {
        await emailNotificationService.sendContactConfirmation({
          email: formData.email,
          name: formData.fullName,
          subject: formData.inquiryType || 'General Inquiry',
          inquiryId: inquiry.id
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the submission if email fails
      }

      dispatch(addNotification({
        message: 'Your inquiry has been submitted successfully! We will contact you soon. A confirmation email has been sent to your inbox.',
        type: 'success'
      }));

      // Reset form
      setFormData({
        fullName: '',
        email: '',
        countryCode: 'GH',
        phone: '',
        inquiryType: '',
        message: ''
      });
    } catch (error) {
      console.error('Failed to submit inquiry:', error);
      dispatch(addNotification({
        message: error.response?.data?.message || 'Failed to submit inquiry. Please try again.',
        type: 'error'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleBlur = () => {
    setFocusedField(null);
  };

  return (
    <section className="pt-16 sm:pt-20 lg:pt-24 pb-12 bg-white from-white via-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Content - Contact Form */}
          <div className={`lg:col-span-2 p-6 sm:bg-white sm:rounded-2xl sm:border sm:border-gray-200 sm:shadow-lg hover:shadow-2xl sm:p-8 transition-all duration-700 hover:scale-[1.02] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-black leading-tight mb-4">
                {t.title}
              </h1>
              <p className="text-base text-gray-600 leading-relaxed">
                {t.text}
              </p>
            </div>

            {/* Contact Form */}
            <form id="contact-form" onSubmit={handleSubmit} className="scroll-mt-32 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  pattern="[a-zA-Z\s\-']+"
                  maxLength="100"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 text-sm hover:border-gray-400"
                  placeholder="Full Name"
                  title="Full name can only contain letters, spaces, hyphens, and apostrophes"
                />

                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 text-sm hover:border-gray-400"
                  placeholder="Email Address"
                />
              </div>

              {/* Professional Phone Input with Country Code Selector (Like MoMo) */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
                
                {/* Helper Text - NO PHONE NUMBERS */}
                <p className="text-xs text-gray-500 -mt-1">
                  💡 Tip: Enter your phone number without the leading 0
                </p>

                <div className="flex gap-2 items-stretch">
                  {/* Country Code Selector - Simple Dropdown */}
                  <select
                    value={formData.countryCode}
                    onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                    className="h-12 px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 hover:border-gray-400 bg-white appearance-none min-w-[140px] cursor-pointer text-sm font-medium"
                  >
                    {COUNTRY_CODES.map(country => (
                      <option key={country.code} value={country.code}>
                        {country.flag} {country.name} ({country.dial})
                      </option>
                    ))}
                  </select>

                  {/* Phone Number Input */}
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    {...getPhoneInputAttributes()}
                    required
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 text-sm hover:border-gray-400"
                    placeholder={COUNTRY_CODES.find(c => c.code === formData.countryCode)?.placeholder || 'Enter phone number'}
                  />
                </div>
              </div>

              {/* Inquiry Type */}

              <select
                id="inquiryType"
                name="inquiryType"
                value={formData.inquiryType}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 text-sm hover:border-gray-400 appearance-none bg-white"
              >
                <option value="">Select inquiry type</option>
                <option value="partnership">Partnership</option>
                <option value="collaboration">Collaboration</option>
                <option value="general">General Inquiry</option>
                <option value="support">Support</option>
                <option value="media">Media & Press</option>
              </select>

              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2] transition-all duration-300 resize-vertical text-sm hover:border-gray-400"
                placeholder="Tell us about your project or inquiry..."
              ></textarea>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#004fa2] hover:bg-[#003a7a] disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin">
                        <Send size={18} />
                      </div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Message
                    </>
                  )}
                </button>
              </div>

              <div className="text-center pt-2">
                <p className="text-xs text-gray-500">
                  {t.note}
                </p>
              </div>
            </form>
          </div>

          {/* Right Content - Contact Information */}
          <div className="space-y-6">
            
            {/* Contact Details */}
            <div className="space-y-4">
              
              <div className="group bg-white border border-gray-200 hover:border-[#004fa2]/30 px-5 py-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#004fa2]/10 group-hover:bg-[#004fa2]/20 rounded-lg flex items-center justify-center transition-colors duration-300">
                    <MapPin className="text-[#004fa2]" size={18} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Our Location</div>
                    <span className="text-base text-gray-900 font-semibold">{site.address}</span>
                  </div>
                </div>
              </div>

              <div className="group bg-white border border-gray-200 hover:border-[#004fa2]/30 px-5 py-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#004fa2]/10 group-hover:bg-[#004fa2]/20 rounded-lg flex items-center justify-center transition-colors duration-300">
                    <Mail className="text-[#004fa2]" size={18} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Email Address</div>
                    <a href={`mailto:${site.email}`} className="text-base text-gray-900 font-semibold hover:text-[#004fa2] break-all">{site.email}</a>
                  </div>
                </div>
              </div>

              <div className="group bg-white border border-gray-200 hover:border-[#004fa2]/30 px-5 py-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#004fa2]/10 group-hover:bg-[#004fa2]/20 rounded-lg flex items-center justify-center transition-colors duration-300">
                    <Phone className="text-[#004fa2]" size={18} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Phone Number</div>
                    <a href={telLink(site.phone)} className="text-base text-gray-900 font-semibold hover:text-[#004fa2]">{site.phone}</a>
                    {site.hoursWeekday && <p className="mt-1 text-sm text-gray-500">Weekdays: {site.hoursWeekday}</p>}
                    {site.hoursWeekend && <p className="text-sm text-gray-500">Weekends: {site.hoursWeekend}</p>}
                  </div>
                </div>
              </div>

            </div>

            {/* Social Media */}
            <div className="bg-white border border-gray-200 px-5 py-6 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Connect With Us</h3>
              <div className="flex items-center space-x-3 mb-0 flex-wrap gap-y-3">
                <SocialLinks socials={site.socials} linkClassName="w-10 h-10 bg-[#004fa2] text-white rounded-lg flex items-center justify-center hover:bg-[#003a7a] transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-lg" />
              </div>
            </div>

          </div>
          
        </div>
      </div>
    </section>
  );
};

export default ContactHero;


