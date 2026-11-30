import { HealthCheckRating, type Patient } from "../types.ts";

const patientsData: Patient[] = [
  {
    id: "d2773336-f723-11e9-8f0b-362b9e155667",
    name: "John McClane",
    dateOfBirth: "1986-07-09",
    ssn: "090786-122X",
    gender: "male",
    occupation: "New york city cop",
    entries: [
      {
        id: "d811e46d-52b6-4d3d-8388-1c82b60b442d",
        date: "2019-08-05",
        type: "OccupationalHealthcare",
        specialist: "MD House",
        employerName: "NYPD",
        diagnosisCodes: ["S62.5"],
        description:
          "Hourly acrobatics, often falling off skyscrapers and getting shot at.",
        sickLeave: {
          startDate: "2019-08-05",
          endDate: "2019-08-28",
        },
      },
      {
        id: "d811e46d-52b6-4d3d-8388-1c82b60b442f",
        date: "2019-08-06",
        type: "Hospital",
        specialist: "MD House",
        diagnosisCodes: ["S62.5"],
        description: "Thumb has healed after cast removal.",
        discharge: {
          date: "2019-08-06",
          criteria: "Full mobility restored.",
        },
      },
      {
        id: "d811e46d-52b6-4d3d-8388-1c82b60b442e",
        date: "2019-01-02",
        type: "HealthCheck",
        specialist: "MD House",
        description: "Yearly checkup",
        healthCheckRating: HealthCheckRating.Healthy,
      },
    ],
  },
  {
    id: "d2773598-f723-11e9-8f0b-362b9e155667",
    name: "Martin Riggs",
    dateOfBirth: "1979-01-30",
    ssn: "300179-77A",
    gender: "male",
    occupation: "Cop",
    entries: [
      {
        id: "fcd59fa6-c4b4-4fec-ac4d-62677f51aa73",
        date: "2019-09-10",
        type: "Hospital",
        specialist: "MD House",
        diagnosisCodes: ["M24.2"],
        description: "Left shoulder dislocation after jumping from moving car.",
        discharge: {
          date: "2019-09-12",
          criteria: "Shoulder stabilized and pain managed.",
        },
      },
    ],
  },
  {
    id: "d27736ec-f723-11e9-8f0b-362b9e155667",
    name: "Hans Gruber",
    dateOfBirth: "1970-04-25",
    ssn: "250470-555L",
    gender: "other",
    occupation: "Technician",
    entries: [],
  },
  {
    id: "d2773822-f723-11e9-8f0b-362b9e155667",
    name: "Dana Scully",
    dateOfBirth: "1974-01-05",
    ssn: "050174-432N",
    gender: "female",
    occupation: "Forensic Pathologist",
    entries: [],
  },
  {
    id: "d2773c6e-f723-11e9-8f0b-362b9e155667",
    name: "Matti Luukkainen",
    dateOfBirth: "1971-04-09",
    ssn: "090471-8890",
    gender: "male",
    occupation: "Digital evangelist",
    entries: [],
  },
];

export default patientsData;
