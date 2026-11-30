import { useState, type Dispatch, type SetStateAction } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Male, Female, Transgender } from "@mui/icons-material";
import {
  Gender,
  type NonSensitivePatient,
  type PatientFormValues,
} from "../types";
import patientService from "../services/patients";
import AddPatientForm from "./AddPatientForm";

interface Props {
  patients: NonSensitivePatient[];
  setPatients: Dispatch<SetStateAction<NonSensitivePatient[]>>;
}

const renderGenderIcon = (gender: Gender) => {
  switch (gender) {
    case Gender.Male:
      return <Male fontSize="small" />;
    case Gender.Female:
      return <Female fontSize="small" />;
    case Gender.Other:
      return <Transgender fontSize="small" />;
    default:
      return null;
  }
};

const PatientListPage = ({ patients, setPatients }: Props) => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const openModal = (): void => {
    setError(undefined);
    setModalOpen(true);
  };

  const closeModal = (): void => {
    setModalOpen(false);
    setError(undefined);
  };

  const handleCreatePatient = async (
    values: PatientFormValues,
  ): Promise<void> => {
    try {
      const created = await patientService.create(values);

      const newNonSensitivePatient: NonSensitivePatient = {
        id: created.id,
        name: created.name,
        gender: created.gender,
        occupation: created.occupation,
        dateOfBirth: created.dateOfBirth,
      };

      setPatients((prev) => prev.concat(newNonSensitivePatient));
      setModalOpen(false);
      setError(undefined);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        if (typeof e.response?.data === "string") {
          setError(
            e.response.data.replace("Something went wrong. Error: ", ""),
          );
        } else if (
          e.response?.data &&
          typeof e.response.data === "object" &&
          "error" in e.response.data &&
          typeof e.response.data.error === "string"
        ) {
          setError(e.response.data.error);
        } else {
          setError("Failed to create patient");
        }
      } else {
        setError("Unknown error");
      }
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ marginBottom: "0.75em" }}>
        Patient list
      </Typography>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Gender</TableCell>
            <TableCell>Occupation</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {patients.map((patient) => (
            <TableRow key={patient.id}>
              <TableCell>
                <Link to={`/patients/${patient.id}`}>{patient.name}</Link>
              </TableCell>
              <TableCell>{renderGenderIcon(patient.gender)}</TableCell>
              <TableCell>{patient.occupation}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={modalOpen} onClose={closeModal} fullWidth>
        <DialogTitle>Add a new patient</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ marginBottom: 2 }}>
              {error}
            </Alert>
          )}
          <AddPatientForm
            onSubmit={handleCreatePatient}
            onCancel={closeModal}
          />
        </DialogContent>
      </Dialog>

      <Button
        variant="contained"
        color="primary"
        onClick={openModal}
        sx={{ marginTop: "1em" }}
      >
        Add New Patient
      </Button>
    </Box>
  );
};

export default PatientListPage;
