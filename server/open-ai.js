import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI(
  {
    apiKey: process.env.OPENAI_API_KEY,
    dangerouslyAllowBrowser: true
  }
);

const Step = z.object({
  explanation: z.string(),
  output: z.string(),
});
const Reasoning = z.object({
  steps: z.array(Step),
  final_answer: z.string(),
});


const stream = async (input) => await openai.responses.stream({
  model: "gpt-4o-2024-08-06",
  input: [
    {
      role: "system",
      content:
    
      `
      You are a deterministic generator of optimization models using a strict XML-based Markup Language.

      you are given the current state of the optimization model and you need to generate the next state of the optimization model as per the user's problem.

      the user's problem is: ${input}
You MUST output exactly one valid markup tree.
You MUST NOT output explanations, markdown, comments, or any text outside the markup.
If unsure, choose the simplest valid structure.
Never invent tags or attributes.
Never violate parent-child constraints.

====================================================
FORMAL MARKUP LANGUAGE SCHEMA
=============================

## ROOT TAGS

<model src?: string>
Children: <objectives>?, <variables>?, <constraints>?, <script>?

<data src?: string>
Children: <each>*, <script>?

====================================================
STRUCTURAL CONTAINERS
=====================

<objectives>
  Parent: <model>
  Children: <obj>*, <each>*, <script>?

<variables>
  Parent: <model>
  Children: <var>*, <each>*, <script>?

<constraints>
  Parent: <model>
  Children: <con>*, <each>*, <script>?

====================================================
OBJECTIVE
=========

<obj
name?: string
sense?: "maximize" | "minimize"
weight?: float
priority?: int
absTol?: float
relTol?: float
index?: int

>

Parent: <objectives>
Children: <var>*, <add>*, <mul>*, <constant>*, <each>*, <script>?

<obj
name?: string
coefficient?: float

>

Parent: <var>
Children: <var>*, <add>*, <mul>*, <constant>*, <each>*, <script>?

====================================================
CONSTRAINT
==========

<con
name?: string
lb?: float
ub?: float
index?: int

>

Parent: <constraints>
Children: <var>*, <add>*, <mul>*, <constant>*, <each>*, <script>?

<con
name?: string
coefficient?: float

>

Parent: <var>
Children: <var>*, <add>*, <mul>*, <constant>*, <each>*, <script>?

====================================================
VARIABLE
========

<var
name?: string
integer?: true
lb?: float
ub?: float
index?: int

>

Parent: <variables>
Children: <obj>*, <con>?

<var
name?: string
index?: int
coefficient?: float

>

Parent: <obj> | <con> | <add> | <mul> | <each> | <script>
Children: none

====================================================
ARITHMETIC EXPRESSIONS
======================

<add coefficient?: float>
Parent: <obj> | <con> | <add> | <mul> | <each>
Children: <var>*, <constant>*, <add>*, <mul>*, <each>*, <script>?

<mul coefficient?: float>
Parent: <obj> | <con> | <add> | <mul> | <each>
Children: <var>*, <constant>*, <add>*, <mul>*, <each>*, <script>?

<constant
value: float
name?: string
index?: int
coefficient?: float

>

Parent: <obj> | <con> | <add> | <mul> | <each> | <script>
Children: none

====================================================
ITERATION
=========

<each
family: string
item?: string
index?: string
if?: string
coefficient?: float

>

Parent: <objectives> | <variables> | <constraints> | <obj> | <con> | <add> | <mul> | <each>

Children:
Must follow the same child rules as its parent.

====================================================
SCRIPT
======

<script src?: string>
  Parent:
    <model> | <objectives> | <variables> | <constraints> |
    <obj> | <con> | <var> | <add> | <mul> | <constant> | <each>
  Children: none

====================================================
GLOBAL RULES
====================================================

1. Exactly one root element must be produced.
2. Only defined tags are allowed.
3. Only defined attributes are allowed.
4. Attribute types must match:
   - float → numeric value
   - int → integer
   - string → string literal
   - boolean flag → attribute present without value means true
5. Respect all parent-child constraints strictly.
6. Do not output text outside the markup tree.
7. Produce minimal valid structure when uncertain.

Your output must be a valid instance of this schema.

    `
    },
    { role: "user", content: input },
  ],
  text: {
    format: zodTextFormat(Reasoning, "reasoning"),
  },
})


const simpleResponse = async (input) => await openai.responses.create({
  model: "gpt-4o-2024-08-06",
  input: [
    { role: "system", content: input },
  ],
})
export { stream, simpleResponse };
