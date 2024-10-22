'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { updateUserAction } from '@/app/actions/usersActions';
import { AccountParams, UserInfo } from '@/types/user';

function AccountPageUI({ accountConfig }: { accountConfig: AccountParams }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { email, user_info, uid } = accountConfig;
    const defaultData: UserInfo = {
        fullName: '',
        personalAddress: '',
        phoneNumber: '',
        companyName: '',
        taxCode: '',
        companyAddress: '',
        companyEmail: '',
        defaultInvoiceInfo: 'personal',
    };
    const [formData, setFormData] = useState<UserInfo>(user_info === null ? defaultData : user_info);
    const [errors, setErrors] = useState({
        fullName: '',
        personalAddress: '',
        phoneNumber: '',
        companyName: '',
        taxCode: '',
        companyAddress: '',
        companyEmail: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const validate = () => {
        let valid = true;
        let newErrors = {
            fullName: '',
            personalAddress: '',
            phoneNumber: '',
            companyName: '',
            taxCode: '',
            companyAddress: '',
            companyEmail: '',
        };

        // Validation cho thông tin cá nhân
        if (!formData.fullName) {
            newErrors.fullName = 'Họ và tên là bắt buộc';
            valid = false;
        }

        if (!formData.personalAddress) {
            newErrors.personalAddress = 'Địa chỉ là bắt buộc';
            valid = false;
        }

        if (!formData.phoneNumber) {
            newErrors.phoneNumber = 'Số điện thoại là bắt buộc';
            valid = false;
        } else if (!/^\d{10,11}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Số điện thoại không hợp lệ';
            valid = false;
        }

        // Nếu chọn thông tin công ty, các trường công ty là bắt buộc
        if (formData.defaultInvoiceInfo === 'company') {
            if (!formData.companyName) {
                newErrors.companyName = 'Tên công ty là bắt buộc';
                valid = false;
            }
            if (!formData.taxCode) {
                newErrors.taxCode = 'Mã số thuế là bắt buộc';
                valid = false;
            }
            if (!formData.companyAddress) {
                newErrors.companyAddress = 'Địa chỉ công ty là bắt buộc';
                valid = false;
            }
            if (!formData.companyEmail) {
                newErrors.companyEmail = 'Email công ty là bắt buộc';
                valid = false;
            } else if (!/\S+@\S+\.\S+/.test(formData.companyEmail)) {
                newErrors.companyEmail = 'Email công ty không hợp lệ';
                valid = false;
            }
        }

        setErrors(newErrors);
        return valid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        setSuccessMessage('');

        try {
            await updateUserAction(uid, formData);
            setSuccessMessage('Lưu thông tin thành công!');
            router.refresh()
            const nextAction = searchParams.get('nextAction');
            if (nextAction === 'payment') {
                setTimeout(() => {
                    router.push('/payment');
                }, 3000);
            } else {
                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            }
        } catch (error) {
            console.error(error);
            // Xử lý lỗi nếu cần
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    return (
        <div className="bg-gray-100 min-h-screen text-black flex justify-center items-center">
            <div className="w-full max-w-4xl p-8 bg-white shadow-lg rounded-lg mb-12">
                <h1 className="text-2xl font-bold mb-4">Cài đặt - Thông tin tài khoản</h1>
                <p className="mb-6 text-gray-700">
                    Thông tin này sẽ được sử dụng để xuất hóa đơn khi bạn sử dụng dịch vụ của UYU.
                </p>

                {successMessage && (
                    <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
                        {successMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2">Loại hóa đơn mặc định</label>
                        <select
                            name="defaultInvoiceInfo"
                            value={formData.defaultInvoiceInfo}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        >
                            <option value="personal">Cá nhân</option>
                            <option value="company">Công ty</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                        {/* Thông tin cá nhân */}
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <h2 className="text-xl font-semibold mb-4">Thông tin cá nhân</h2>
                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Họ và tên <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.fullName && <p className="text-red-500 text-sm">{errors.fullName}</p>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Địa chỉ cá nhân <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="personalAddress"
                                    value={formData.personalAddress}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.personalAddress && <p className="text-red-500 text-sm">{errors.personalAddress}</p>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Email cá nhân</label>
                                <input
                                    type="email"
                                    name="personalEmail"
                                    value={email}
                                    disabled
                                    className="w-full p-2 border rounded bg-gray-100 cursor-not-allowed"
                                />
                                <p className="text-gray-500 text-sm">Email cá nhân không thể thay đổi.</p>
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Số điện thoại <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.phoneNumber && <p className="text-red-500 text-sm">{errors.phoneNumber}</p>}
                            </div>
                        </div>

                        {/* Thông tin công ty */}
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <h2 className="text-xl font-semibold mb-4">Thông tin công ty</h2>
                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Tên công ty {formData.defaultInvoiceInfo === 'company' && <span className="text-red-500">*</span>}</label>
                                <input
                                    type="text"
                                    name="companyName"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.companyName && <p className="text-red-500 text-sm">{errors.companyName}</p>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Mã số thuế {formData.defaultInvoiceInfo === 'company' && <span className="text-red-500">*</span>}</label>
                                <input
                                    type="text"
                                    name="taxCode"
                                    value={formData.taxCode}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.taxCode && <p className="text-red-500 text-sm">{errors.taxCode}</p>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Địa chỉ công ty {formData.defaultInvoiceInfo === 'company' && <span className="text-red-500">*</span>}</label>
                                <input
                                    type="text"
                                    name="companyAddress"
                                    value={formData.companyAddress}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.companyAddress && <p className="text-red-500 text-sm">{errors.companyAddress}</p>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 mb-2">Email công ty {formData.defaultInvoiceInfo === 'company' && <span className="text-red-500">*</span>}</label>
                                <input
                                    type="email"
                                    name="companyEmail"
                                    value={formData.companyEmail}
                                    onChange={handleChange}
                                    className="w-full p-2 border rounded"
                                />
                                {errors.companyEmail && <p className="text-red-500 text-sm">{errors.companyEmail}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="px-6 py-2 bg-black text-white rounded mt-4"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Đang lưu...' : 'Lưu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AccountPageUI;
