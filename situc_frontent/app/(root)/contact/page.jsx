'use client';

import React, { useState } from 'react';

async function submitForm(endpoint, data, failureMessage) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response. Please try again later.');
  }

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error('The server returned an invalid response. Please try again later.');
  }
  if (!response.ok) {
    throw new Error(typeof result.error === 'string' ? result.error : failureMessage);
  }
  if (typeof result.message !== 'string') {
    throw new Error('The server returned an unexpected response. Please try again later.');
  }
}

export default function ContactPage() {
  // Modal toggle state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Contact form states
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  // Membership modal form states
  const [membershipSubmitted, setMembershipSubmitted] = useState(false);
  const [membershipError, setMembershipError] = useState('');
  const [membershipSubmitting, setMembershipSubmitting] = useState(false);
  const [membershipData, setMembershipData] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    membershipType: 'Individual Worker',
    message: '',
  });

  // Handlers for Contact Form
  const handleContactChange = (e) => {
    setContactData({ ...contactData, [e.target.name]: e.target.value });
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactSubmitting(true);
    setContactError('');
    try {
      await submitForm(
        '/api/contact',
        contactData,
        'Unable to send your message. Please try again.',
      );
      setContactSubmitted(true);
    } catch (error) {
      setContactError(error.message || 'Unable to send your message. Please try again.');
    } finally {
      setContactSubmitting(false);
    }
  };

  // Handlers for Membership Form Modal
  const handleMembershipChange = (e) => {
    setMembershipData({ ...membershipData, [e.target.name]: e.target.value });
  };

  const handleMembershipSubmit = async (e) => {
    e.preventDefault();
    setMembershipSubmitting(true);
    setMembershipError('');
    try {
      await submitForm(
        '/api/membership',
        {
          full_name: membershipData.fullName,
          email: membershipData.email,
          phone: membershipData.phone,
          organization: membershipData.organization,
          membership_type: membershipData.membershipType,
          message: membershipData.message,
        },
        'Unable to submit your application. Please try again.',
      );
      setMembershipSubmitted(true);
    } catch (error) {
      setMembershipError(error.message || 'Unable to submit your application. Please try again.');
    } finally {
      setMembershipSubmitting(false);
    }
  };

  const closeMembershipModal = () => {
    setIsModalOpen(false);
    setMembershipSubmitted(false);
  };

  return (
    <main className="min-h-screen bg-[#FFFFFF] py-12 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-black text-[#171717] uppercase tracking-tight">
            Contact Us & Membership
          </h1>
          <div className="w-16 h-1 bg-[#DC143C] mx-auto my-3"></div>
          <p className="text-[#171717] text-sm md:text-base max-w-2xl mx-auto">
            Get in touch with the SITUC Secretariat or apply to become an official union member today.
          </p>
        </div>

        <div className="bg-[#FFFFFF] text-[#171717] rounded-lg p-6 md:p-8 mb-10 shadow-xl flex flex-col md:flex-row items-center justify-between border border-[#90DEFF]">
          <div className="mb-6 md:mb-0 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#DC143C] bg-[#FFEE8C] px-3 py-1 rounded inline-block mb-2">
              Membership Drive
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold leading-tight">
              Do You Want Membership with SITUC?
            </h2>
            <p className="text-[#171717] text-sm mt-1">
              Join thousands of workers and affiliate trade unions standing together for fair wages, safety, and worker rights across Nepal.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#DC143C] hover:bg-[#90DEFF] hover:text-[#171717] text-[#FFFFFF] font-black text-xs md:text-sm uppercase px-8 py-4 rounded shadow-lg transition-all duration-200 whitespace-nowrap transform hover:-translate-y-0.5"
          >
            Apply For Membership Now
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 bg-[#FFFFFF] p-6 md:p-8 rounded-lg shadow-sm border border-[#90DEFF] flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-black text-[#171717] mb-6 pb-2 border-b-2 border-[#DC143C] uppercase tracking-wider">
                Central Secretariat
              </h3>

              <div className="space-y-6 text-sm text-[#171717]">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#FFEE8C] text-[#171717] rounded-full flex items-center justify-center shrink-0 text-lg font-bold">
                    📍
                  </div>
                  <div>
                    <strong className="block text-[#171717] font-extrabold uppercase text-xs tracking-wider mb-0.5">
                      Address:
                    </strong>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Jayabageshwori%2C+Kathmandu%2C+Nepal"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View Jayabageshwori, Kathmandu in Google Maps"
                      className="font-semibold text-[#DC143C] hover:underline"
                    >
                      Jayabageshwori, Kathmandu, Nepal
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#FFEE8C] text-[#171717] rounded-full flex items-center justify-center shrink-0 text-lg font-bold">
                    📞
                  </div>
                  <div>
                    <strong className="block text-[#171717] font-extrabold uppercase text-xs tracking-wider mb-0.5">
                      Phone Number:
                    </strong>
                    <a
                      href="tel:+9779851077474"
                      className="font-semibold text-[#DC143C] hover:underline"
                    >
                      +977 9851077474
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#FFEE8C] text-[#171717] rounded-full flex items-center justify-center shrink-0 text-lg font-bold">
                    ✉️
                  </div>
                  <div>
                    <strong className="block text-[#171717] font-extrabold uppercase text-xs tracking-wider mb-0.5">
                      Email Address:
                    </strong>
                    info@situc.org.np
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#FFEE8C] text-[#171717] rounded-full flex items-center justify-center shrink-0 text-lg font-bold">
                    🕒
                  </div>
                  <div>
                    <strong className="block text-[#171717] font-extrabold uppercase text-xs tracking-wider mb-0.5">
                      Office Hours:
                    </strong>
                    Sunday – Friday: 10:00 AM – 5:00 PM
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-[#FFFFFF] p-5 rounded-lg border border-[#90DEFF] text-center">
              <h4 className="font-extrabold text-[#171717] text-sm uppercase">
                Interested in Joining?
              </h4>
              <p className="text-xs text-[#171717] mt-1 mb-4">
                Fill out our quick online membership form to register your application.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full bg-[#DC143C] text-[#FFFFFF] hover:bg-[#90DEFF] hover:text-[#171717] text-xs font-extrabold uppercase py-3 rounded transition-colors shadow-sm"
              >
                Open Application Form
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#FFFFFF] p-6 md:p-8 rounded-lg shadow-sm border border-[#90DEFF]">
            <h3 className="text-xl font-black text-[#171717] mb-6 pb-2 border-b-2 border-[#DC143C] uppercase tracking-wider">
              Send Us a Message
            </h3>

            {contactSubmitted ? (
              <div className="bg-[#FFEE8C] border border-[#90DEFF] text-[#171717] p-8 rounded-lg text-center my-6">
                <div className="w-12 h-12 bg-[#FFFFFF] text-[#DC143C] rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                  ✓
                </div>
                <h4 className="font-extrabold text-lg">Message Sent Successfully!</h4>
                <p className="text-sm mt-1">
                  Thank you for reaching out to SITUC. Our team will review your inquiry and get back to you promptly.
                </p>
                <button
                  onClick={() => setContactSubmitted(false)}
                  className="mt-6 bg-[#DC143C] text-[#FFFFFF] text-xs font-bold uppercase px-6 py-2.5 rounded hover:bg-[#90DEFF] hover:text-[#171717] transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-5">
                {contactError && (
                  <p role="alert" className="rounded border border-[#DC143C] bg-[#fff1f2] p-3 text-sm text-[#DC143C]">
                    {contactError}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={contactData.name}
                      onChange={handleContactChange}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-2.5 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={contactData.email}
                      onChange={handleContactChange}
                      placeholder="name@example.com"
                      className="w-full px-4 py-2.5 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    value={contactData.subject}
                    onChange={handleContactChange}
                    placeholder="General Inquiry, Support, or Media Inquiry"
                    className="w-full px-4 py-2.5 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    rows="5"
                    required
                    value={contactData.message}
                    onChange={handleContactChange}
                    placeholder="Write your detailed message here..."
                    className="w-full px-4 py-2.5 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C] transition-colors"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="bg-[#DC143C] hover:bg-[#90DEFF] hover:text-[#171717] text-[#FFFFFF] text-xs font-extrabold uppercase px-8 py-3.5 rounded transition-all duration-200 shadow-md"
                >
                  {contactSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#FFFFFF]/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#FFFFFF] rounded-lg shadow-2xl overflow-hidden border border-[#90DEFF]">
            <div className="bg-[#DC143C] text-[#FFFFFF] p-6 relative">
              <button
                onClick={closeMembershipModal}
                className="absolute top-4 right-4 text-[#FFFFFF] hover:text-[#FFEE8C] text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFEE8C] bg-white/10 px-3 py-1 rounded inline-block mb-2">
                Join SITUC Network
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold">
                Do You Want Membership?
              </h2>
              <p className="text-[#FFFFFF] text-xs md:text-sm mt-1">
                Fill out the application below to register your interest in joining SITUC.
              </p>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto">
              {membershipSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-[#FFEE8C] text-[#DC143C] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                    ✓
                  </div>
                  <h3 className="text-xl font-extrabold text-[#171717]">
                    Application Received!
                  </h3>
                  <p className="text-[#171717] text-sm mt-2 max-w-md mx-auto">
                    Thank you for applying for SITUC membership. Our organizational representative will contact you shortly regarding registration.
                  </p>
                  <button
                    onClick={closeMembershipModal}
                    className="mt-6 bg-[#DC143C] hover:bg-[#90DEFF] hover:text-[#171717] text-[#FFFFFF] text-xs font-bold uppercase px-8 py-3 rounded transition-colors"
                  >
                    Close Window
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMembershipSubmit} className="space-y-4">
                  {membershipError && (
                    <p role="alert" className="rounded border border-[#DC143C] bg-[#fff1f2] p-3 text-sm text-[#DC143C]">
                      {membershipError}
                    </p>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={membershipData.fullName}
                        onChange={handleMembershipChange}
                        placeholder="Enter full name"
                        className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={membershipData.email}
                        onChange={handleMembershipChange}
                        placeholder="name@example.com"
                        className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={membershipData.phone}
                        onChange={handleMembershipChange}
                        placeholder="+977 9800000000"
                        className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                        Union / Workplace Name
                      </label>
                      <input
                        type="text"
                        name="organization"
                        value={membershipData.organization}
                        onChange={handleMembershipChange}
                        placeholder="Your company or trade union"
                        className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                      Membership Category *
                    </label>
                    <select
                      name="membershipType"
                      value={membershipData.membershipType}
                      onChange={handleMembershipChange}
                      className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C] bg-[#FFFFFF]"
                    >
                      <option value="Individual Worker">Individual Worker Membership</option>
                      <option value="Associate Trade Union">Associate Trade Union Membership</option>
                      <option value="Youth Wing">Youth & Student Wing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#171717] uppercase mb-1">
                      Additional Details / Message
                    </label>
                    <textarea
                      name="message"
                      rows="3"
                      value={membershipData.message}
                      onChange={handleMembershipChange}
                      placeholder="Tell us briefly about why you want to join..."
                      className="w-full px-3 py-2 border border-[#90DEFF] rounded text-sm focus:outline-none focus:border-[#DC143C]"
                    ></textarea>
                  </div>

                  <div className="flex justify-end space-x-3 pt-3 border-t border-[#90DEFF]">
                    <button
                      type="button"
                      onClick={closeMembershipModal}
                      className="px-5 py-2.5 rounded text-xs font-bold uppercase text-[#171717] hover:bg-[#FFEE8C] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={membershipSubmitting}
                      className="px-6 py-2.5 rounded text-xs font-extrabold uppercase bg-[#DC143C] hover:bg-[#90DEFF] hover:text-[#171717] text-[#FFFFFF] transition-colors shadow"
                    >
                      {membershipSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}