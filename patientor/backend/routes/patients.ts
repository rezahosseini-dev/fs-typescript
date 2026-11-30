import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { z } from "zod";
import patientService from "../services/patientService.ts";
import { parseNewEntry } from "../utils.ts";
import {
  newPatientSchema,
  type Entry,
  type NewEntry,
  type NewPatientEntry,
  type Patient,
} from "../types.ts";

const router = express.Router();

router.get("/", (_req, res) => {
  res.json(patientService.getNonSensitiveEntries());
});

router.get("/:id", (req: Request<{ id: string }>, res: Response) => {
  const patient = patientService.findById(req.params.id);

  if (!patient) {
    res.status(404).send({ error: "Patient not found" });
    return;
  }

  res.json(patient);
});

const newPatientParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    newPatientSchema.parse(req.body);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

router.post(
  "/",
  newPatientParser,
  (req: Request<unknown, unknown, NewPatientEntry>, res: Response<Patient>) => {
    const addedEntry = patientService.addPatient(req.body);
    res.status(201).json(addedEntry);
  },
);

const newEntryParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    req.body = parseNewEntry(req.body);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

router.post(
  "/:id/entries",
  newEntryParser,
  (
    req: Request<{ id: string }, unknown, NewEntry>,
    res: Response<Entry | { error: string }>,
  ) => {
    const addedEntry = patientService.addEntry(req.params.id, req.body);

    if (!addedEntry) {
      res.status(404).send({ error: "Patient not found" });
      return;
    }

    res.status(201).json(addedEntry);
  },
);

const errorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (error instanceof z.ZodError) {
    res.status(400).send({ error: error.issues });
  } else {
    next(error);
  }
};

router.use(errorMiddleware);

export default router;
