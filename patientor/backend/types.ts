import { z } from "zod";

export const Gender = {
  Male: "male",
  Female: "female",
  Other: "other",
} as const;

export type Gender = (typeof Gender)[keyof typeof Gender];

export const HealthCheckRating = {
  Healthy: 0,
  LowRisk: 1,
  HighRisk: 2,
  CriticalRisk: 3,
} as const;

export type HealthCheckRating =
  (typeof HealthCheckRating)[keyof typeof HealthCheckRating];

export interface Diagnosis {
  code: string;
  name: string;
  latin?: string;
}

export interface BaseEntry {
  id: string;
  description: string;
  date: string;
  specialist: string;
  diagnosisCodes?: Array<Diagnosis["code"]>;
}

export interface Discharge {
  date: string;
  criteria: string;
}

export interface SickLeave {
  startDate: string;
  endDate: string;
}

export interface HospitalEntry extends BaseEntry {
  type: "Hospital";
  discharge: Discharge;
}

export interface OccupationalHealthcareEntry extends BaseEntry {
  type: "OccupationalHealthcare";
  employerName: string;
  sickLeave?: SickLeave;
}

export interface HealthCheckEntry extends BaseEntry {
  type: "HealthCheck";
  healthCheckRating: HealthCheckRating;
}

export type Entry =
  | HospitalEntry
  | OccupationalHealthcareEntry
  | HealthCheckEntry;

export type UnionOmit<T, K extends string | number | symbol> = T extends unknown
  ? Omit<T, K>
  : never;

export type NewEntry = UnionOmit<Entry, "id">;

const genderSchema = z.union([
  z.literal(Gender.Male),
  z.literal(Gender.Female),
  z.literal(Gender.Other),
]);

export const newPatientSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dateOfBirth: z.string().date("Invalid date of birth"),
  ssn: z.string().min(1, "SSN is required"),
  gender: genderSchema,
  occupation: z.string().min(1, "Occupation is required"),
});

export type NewPatientEntry = z.infer<typeof newPatientSchema>;

export interface Patient extends NewPatientEntry {
  id: string;
  entries: Entry[];
}

export type NonSensitivePatient = Omit<Patient, "ssn" | "entries">;

// --- Zod Schemas for NewEntry ---

const baseEntrySchema = z.object({
  description: z.string().min(1, "Description is required"),
  date: z.string().date("Invalid date"),
  specialist: z.string().min(1, "Specialist is required"),
  diagnosisCodes: z.array(z.string()).optional(),
});

const dischargeSchema = z.object({
  date: z.string().date("Invalid discharge date"),
  criteria: z.string().min(1, "Discharge criteria is required"),
});

const sickLeaveSchema = z.object({
  startDate: z.string().date("Invalid sick leave start date"),
  endDate: z.string().date("Invalid sick leave end date"),
});

export const hospitalEntrySchema = baseEntrySchema.extend({
  type: z.literal("Hospital"),
  discharge: dischargeSchema,
});

export const occupationalHealthcareEntrySchema = baseEntrySchema.extend({
  type: z.literal("OccupationalHealthcare"),
  employerName: z.string().min(1, "Employer name is required"),
  sickLeave: sickLeaveSchema.optional(),
});

export const healthCheckRatingSchema = z.union([
  z.literal(HealthCheckRating.Healthy),
  z.literal(HealthCheckRating.LowRisk),
  z.literal(HealthCheckRating.HighRisk),
  z.literal(HealthCheckRating.CriticalRisk),
]);

export const healthCheckEntrySchema = baseEntrySchema.extend({
  type: z.literal("HealthCheck"),
  healthCheckRating: healthCheckRatingSchema,
});

export const newEntrySchema = z.discriminatedUnion("type", [
  hospitalEntrySchema,
  occupationalHealthcareEntrySchema,
  healthCheckEntrySchema,
]);
