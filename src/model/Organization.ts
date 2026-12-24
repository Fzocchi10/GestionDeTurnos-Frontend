import type { BusinessType } from "./types/types";

export type Organization = {
    id: string;
    name: string;
    businessType: BusinessType;
    status:boolean;
    registrationDate: string;
    username: string;
}

export type OrganizationCreate = {
    name: string;
    businessType: BusinessType;
    username: string;
    password: string;
    role: string;
};

export type OrganizationUpdate = {
    name: string;
    businessType: BusinessType;
    status: boolean;
    username?: string;
};
