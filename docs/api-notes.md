# API notes

Ground truth for the Job Tracker app and the deck. Every signature below was read from the installed
type definitions under `node_modules/@angular/*/types/` (Angular 22.3.0). When a later task finds a
difference between the plan and the installed code, it records the deviation at the end of this file.

## Toolchain (installed versions)

| Package | Version |
|---|---|
| Node | 24.21.0 |
| `@angular/*` (core, common, compiler, forms, platform-browser, router, build, cli, compiler-cli) | 22.3.0 (pinned, no `^`) |
| TypeScript | 6.0.3 (`~6.0.2`) |
| Vitest | 5.1.1 |
| Tailwind CSS | 4.3.5 |
| daisyUI | 5.8.2 |
| json-server | 1.0.0-beta.15 |
| concurrently | 10.0.7 |

## Part 1: `ng new`

### Command

What a viewer types (interactive):

```bash
npx @angular/cli@22.3 new angular-22-in-90
```

What this repository was generated with (same answers, passed as flags):

```bash
npx @angular/cli@22.3 new angular-22-in-90 --style=tailwind --ssr=false --ai-config=claude-code --package-manager=npm --interactive=false
```

### Interactive prompts, word for word

Read from the `x-prompt` entries of the installed schematic schemas.

1. From `@schematics/angular/ng-new/schema.json` (`name`):
   `What name would you like to use for the new workspace and initial project?`
   Skipped when the name is passed as an argument, as in the command above.
2. From `@schematics/angular/application/schema.json` (`style`):
   `Which stylesheet system would you like to use?`
   Choices, in order:
   - `CSS             [ https://developer.mozilla.org/docs/Web/CSS                     ]`
   - `Tailwind CSS    [ https://tailwindcss.com                                        ]` (our answer)
   - `Sass (SCSS)     [ https://sass-lang.com/documentation/syntax#scss                ]`
   - `Sass (Indented) [ https://sass-lang.com/documentation/syntax#the-indented-syntax ]`
   - `Less            [ http://lesscss.org                                             ]`
3. From `@schematics/angular/application/schema.json` (`ssr`):
   `Do you want to enable Server-Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)?`
   Our answer: `No` (schema default `false`).
4. From `@schematics/angular/ai-config/schema.json` (`tool`, reached through `ng-new` option `aiConfig`):
   `Which AI tools should Angular integrate with? https://angular.dev/ai/develop-with-ai`
   Choices, in order:
   - `None`
   - ``Claude Code   [ `CLAUDE.md` + Angular MCP server config ]`` (our answer)
   - ``Cursor        [ `AGENTS.md` + Angular MCP server config ]``
   - ``Gemini CLI    [ `GEMINI.md` + Angular MCP server config ]``
   - ``Open AI Codex [ `AGENTS.md` + Angular MCP server config ]``
   - ``VSCode        [ `AGENTS.md` + Angular MCP server config ]``

There is no prompt for routing or zoneless. Routing defaults to on (`app.routes.ts` is generated), and
the app is zoneless with no `zone.js` dependency. On a machine where the CLI has never run, the CLI can
also ask once: `Would you like to share pseudonymous usage data about this project with the Angular Team`
(from `@angular/cli/lib`, not a schematic prompt).

### Generated files

`ng new` output, in order (sizes as printed):

```text
CREATE angular-22-in-90/.prettierrc (161 bytes)
CREATE angular-22-in-90/README.md (1466 bytes)
CREATE angular-22-in-90/.editorconfig (314 bytes)
CREATE angular-22-in-90/.gitignore (622 bytes)
CREATE angular-22-in-90/angular.json (1933 bytes)
CREATE angular-22-in-90/package.json (886 bytes)
CREATE angular-22-in-90/tsconfig.json (908 bytes)
CREATE angular-22-in-90/tsconfig.app.json (398 bytes)
CREATE angular-22-in-90/tsconfig.spec.json (409 bytes)
CREATE angular-22-in-90/.postcssrc.json (53 bytes)
CREATE angular-22-in-90/CLAUDE.md (2909 bytes)
CREATE angular-22-in-90/.mcp.json (121 bytes)
CREATE angular-22-in-90/.vscode/extensions.json (130 bytes)
CREATE angular-22-in-90/.vscode/launch.json (470 bytes)
CREATE angular-22-in-90/.vscode/tasks.json (978 bytes)
CREATE angular-22-in-90/src/main.ts (222 bytes)
CREATE angular-22-in-90/src/index.html (299 bytes)
CREATE angular-22-in-90/src/styles.css (104 bytes)
CREATE angular-22-in-90/src/app/app.css (0 bytes)
CREATE angular-22-in-90/src/app/app.spec.ts (690 bytes)
CREATE angular-22-in-90/src/app/app.ts (299 bytes)
CREATE angular-22-in-90/src/app/app.html (20144 bytes)
CREATE angular-22-in-90/src/app/app.config.ts (312 bytes)
CREATE angular-22-in-90/src/app/app.routes.ts (77 bytes)
CREATE angular-22-in-90/public/favicon.ico (15086 bytes)
```

Then `npm install` runs and the CLI creates the first git commit (`initial commit`). The CLI names the
branch after the git default (`master` here); this repository renamed it to `main`.

Notable generated content:

- `src/app/app.ts`: `class App` with no `standalone`, no `changeDetection`, `title = signal('angular-22-in-90')`.
- `src/app/app.config.ts`: `provideBrowserGlobalErrorListeners()` and `provideRouter(routes)`. No `provideZonelessChangeDetection()`, no `provideHttpClient()`.
- `.mcp.json`: Angular CLI MCP server, `npx -y @angular/cli mcp`.
- `.postcssrc.json`: `@tailwindcss/postcss` plugin.
- `angular.json`: test builder `@angular/build:unit-test` (Vitest with jsdom).

### Additions in this scaffold

- `src/styles.css`: daisyUI enabled with the `dim` theme as default:

  ```css
  @import 'tailwindcss';
  @plugin 'daisyui' {
    themes: dim --default;
    logs: false;
  }
  ```

  `logs: false` stops daisyUI from printing its banner on every build, so `ng test` output stays clean.
- `db.json`: 8 jobs for json-server.
- `package.json` scripts: `api` and `start` (below).

## json-server

- Version 1.0.0-beta.15 (the `latest` dist-tag). `engines.node` is `>=22.12.0`, so Node 24 works.
- `--port` is supported (`-p, --port <port>`, default 3000). The script runs as written:
  `"api": "json-server db.json --port 3000"`.
- It watches `db.json` and serves `./public` as static files if the folder exists. Endpoints:
  `GET/POST /jobs`, `GET/PUT/PATCH/DELETE /jobs/:id`.
- `npm start` runs `concurrently -k -n api,web "npm run api" "ng serve"`: json-server on 3000, dev server on 4200.

## Signatures

### `@angular/core`

`signal`, from `@angular/core/types/_chrome_dev_tools_performance-chunk.d.ts` (`@publicApi`):

```ts
declare function signal<T>(initialValue: T, options?: CreateSignalOptions<T>): WritableSignal<T>;
```

`computed`, from `@angular/core/types/core.d.ts` (`@publicApi`):

```ts
declare function computed<T>(computation: () => T, options?: CreateComputedOptions<T>): Signal<T>;
```

`effect`, from `@angular/core/types/_debug_node-chunk.d.ts` (`@publicApi 20.0`):

```ts
declare function effect(effectFn: (onCleanup: EffectCleanupRegisterFn) => void, options?: CreateEffectOptions): EffectRef;
```

`linkedSignal`, from `@angular/core/types/core.d.ts` (`@publicApi 20.0`). Shorthand form, then the object
form with `source` and `computation`:

```ts
declare function linkedSignal<D>(computation: () => D, options?: {
    equal?: ValueEqualityFn<NoInfer<D>>;
    debugName?: string;
    set?: (value: NoInfer<D>, rawSet: (value: NoInfer<D>) => void) => void;
}): WritableSignal<D>;

declare function linkedSignal<S, D>(options: {
    source: () => S;
    computation: (source: NoInfer<S>, previous?: {
        source: NoInfer<S>;
        value: NoInfer<D>;
    }) => D;
    equal?: ValueEqualityFn<NoInfer<D>>;
    debugName?: string;
    set?: (value: NoInfer<D>, rawSet: (value: NoInfer<D>) => void) => void;
}): WritableSignal<D>;
```

Note: both forms accept a `set` option in 22.3. The deck does not need it.

`input` and `input.required`, from `@angular/core/types/core.d.ts`:

```ts
interface InputFunction {
    <T>(): InputSignal<T | undefined>;
    <T>(initialValue: T, opts?: InputOptionsWithoutTransform<T>): InputSignal<T>;
    // ...transform overloads omitted
    required: {
        <T>(opts?: InputOptionsWithoutTransform<T>): InputSignal<T>;
        <T, TransformT>(opts: InputOptionsWithTransform<T, TransformT>): InputSignalWithTransform<T, TransformT>;
    };
}
declare const input: InputFunction;
```

`output`, from `@angular/core/types/_api-chunk.d.ts` (`@publicApi 19.0`):

```ts
declare function output<T = void>(opts?: OutputOptions): OutputEmitterRef<T>;

declare class OutputEmitterRef<T> implements OutputRef<T> {
    subscribe(callback: (value: T) => void): OutputRefSubscription;
    emit(value: T): void;
}
```

`model`, from `@angular/core/types/core.d.ts`:

```ts
interface ModelFunction {
    <T>(): ModelSignal<T | undefined>;
    <T>(initialValue: T, opts?: ModelOptions): ModelSignal<T>;
    required: {
        <T>(opts?: ModelOptions): ModelSignal<T>;
    };
}
declare const model: ModelFunction;
```

`Service`, from `@angular/core/types/core.d.ts` (`@publicApi`). A class decorator that makes the class
injectable and, by default, provided in root:

```ts
interface ServiceDecorator {
    (): TypeDecorator;
    (options: { autoProvided: false }): TypeDecorator;
    <T>(options: { autoProvided?: true; factory: () => T }): /* class decorator returning Type<T> */;
    (options?: { autoProvided?: true }): TypeDecorator;
}
declare const Service: ServiceDecorator;
```

Usage: `@Service() export class JobsApi { private http = inject(HttpClient); }`.

### `@angular/common/http`

`httpResource`, from `@angular/common/types/http.d.ts` (`@publicApi 22.0`). URL function form, with and
without `defaultValue`:

```ts
interface HttpResourceFn {
    <TResult = unknown>(url: (ctx: ResourceParamsContext) => string | undefined, options: HttpResourceOptions<TResult, unknown> & {
        defaultValue: NoInfer<TResult>;
    }): HttpResourceRef<TResult>;
    <TResult = unknown>(url: (ctx: ResourceParamsContext) => string | undefined, options?: HttpResourceOptions<TResult, unknown>): HttpResourceRef<TResult | undefined>;
    // ...request-object form, plus .text(), .blob(), .arrayBuffer() variants
}
declare const httpResource: HttpResourceFn;

interface HttpResourceOptions<TResult, TRaw> {
    parse?: (value: TRaw) => TResult;
    defaultValue?: NoInfer<TResult>;
    injector?: Injector;
    equal?: ValueEqualityFn<NoInfer<TResult>>;
    debugName?: string;
}
```

Passing `defaultValue` removes `undefined` from the value type: `httpResource<Job[]>(() => url, { defaultValue: [] })`
returns `HttpResourceRef<Job[]>`.

Note: the URL function receives an optional `ctx: ResourceParamsContext` argument in 22.3. A zero-argument
arrow function `() => \`${API_URL}/jobs\`` still type-checks.

The ref members, from `@angular/core/types/_api-chunk.d.ts` (`Resource`, `WritableResource`) and
`@angular/common/types/http.d.ts` (`HttpResourceRef`):

```ts
interface Resource<T> {
    readonly value: Signal<T>;
    readonly status: Signal<ResourceStatus>;
    readonly error: Signal<Error | undefined>;
    readonly isLoading: Signal<boolean>;
    hasValue(): boolean;
}
interface WritableResource<T> extends Resource<T> {
    readonly value: WritableSignal<T>;
    set(value: T): void;
    update(updater: (value: T) => T): void;
    asReadonly(): Resource<T>;
    reload(): boolean;
}
interface HttpResourceRef<T> extends WritableResource<T>, ResourceRef<T> {
    readonly headers: Signal<HttpHeaders | undefined>;
    readonly statusCode: Signal<number | undefined>;
    readonly progress: Signal<HttpProgressEvent | undefined>;
    destroy(): void;
}
```

Note: reading `value()` while the resource is in the `error` state throws. Guard with `error()` or
`hasValue()` first in templates.

`HttpClient` is `providedIn: 'root'` in 22.3 (`@angular/common/fesm2022/_module-chunk.mjs`), so it is
injectable without `provideHttpClient()`.

### Resource state in 22.3, verified for Part 6

Read from `@angular/core/types/_api-chunk.d.ts` (`ResourceStatus`, `Resource`) and the implementation in
`@angular/core/fesm2022/_resource-chunk.mjs` (`BaseWritableResource`, `ResourceImpl`):

- `ResourceStatus` is `'idle' | 'error' | 'loading' | 'reloading' | 'resolved' | 'local'`. The JSDoc says:
  "`error` - Loading failed with an error. Reading `value()` will throw; use `hasValue()` or `error()` to
  check first."
- `value()` throws `ResourceValueError` ("Resource is currently in an error state (see Error.cause for
  details)") in the `error` state. This holds even with `defaultValue`: the default is returned only
  while there is no response yet, not after a failed one. Confirmed by a test: removing the guard from
  `JobList.filtered` makes `list page shows a helpful error when the API is down` fail.
- `hasValue()` exists in 22.3. It is `false` in the `error` state, otherwise `value() !== undefined`. With
  `defaultValue: []` it is already `true` during the first load, because `value()` is `[]`. So
  `hasValue()` is a safe guard before `value()`, but it does not tell "loading" apart from "loaded".
- `isLoading()` is `status() === 'loading' || status() === 'reloading'`. A `reload()` moves the resource to
  `reloading` and keeps the previous value.
- `HttpResourceRef.error()` is `Error | undefined`. A 404 sets the `error` state like a network error.

### `@Service` generator

`ng generate service jobs-api` (Angular 22.3.0) writes `src/app/jobs-api.ts` and `src/app/jobs-api.spec.ts`.
`flat` defaults to `true`, `type` is unset (no `.service` suffix), and `injectable` defaults to `false`, so the
class uses `@Service()`. No flags are needed. Generated file:

```ts
import { Service } from '@angular/core';

@Service()
export class JobsApi {}
```

### Testing `httpResource` (Part 6)

- `provideHttpClientTesting()` is enough in specs. `provideHttpClient()` is not needed, because
  `HttpClient` is `providedIn: 'root'` and `provideHttpClientTesting()` replaces `HttpBackend`
  (`@angular/common/fesm2022/http-testing.mjs`). No spec calls `provideHttpClient()`.
- `provideHttpClientTesting()` sets `REQUESTS_CONTRIBUTE_TO_STABILITY` to `false`, but the resource itself
  holds a pending task until it settles. `await fixture.whenStable()` therefore waits for a flushed request
  to reach `value()`, and it never resolves while a resource request is still open.
- Sequence that works: `fixture.detectChanges()` (or `TestBed.tick()` for a bare service) runs the resource
  effect, which sends the request. `httpTesting.expectOne(url).flush(body)` answers it. `await
  fixture.whenStable()` lets the response reach `value()` and re-renders. `fixture.detectChanges()` right
  after `flush()` is not enough: the value arrives asynchronously.
- After `add()` or `updateStatus()` resolves, `TestBed.tick()` runs the effect that sends the reload `GET`.
- `RouterTestingHarness.create(url)` does not wait for stability, so a route test reads the loading text
  right after it, then flushes, then awaits `harness.fixture.whenStable()`.
- A network error is `req.error(new ProgressEvent('error'))`. A 404 is
  `req.flush('Not Found', { status: 404, statusText: 'Not Found' })`.
- `JobsApi` is a root service and `jobs` is a field, so the first `inject(JobsApi)` starts `GET /jobs`.
  The detail page injects `JobsApi`, so `/jobs/:id` also loads the list. Route tests flush both requests.

### `@angular/forms/signals`

Entry point `@angular/forms/signals` (listed in `@angular/forms/package.json` exports). All of the
following are tagged `@publicApi 22.0`.

`form`, from `@angular/forms/types/_structure-chunk.d.ts`:

```ts
declare function form<TModel>(model: WritableSignal<TModel>): FieldTree<TModel>;
declare function form<TModel>(model: WritableSignal<TModel>, schemaOrOptions: SchemaOrSchemaFn<TModel> | FormOptions<TModel>): FieldTree<TModel>;
declare function form<TModel>(model: WritableSignal<TModel>, schema: SchemaOrSchemaFn<TModel>, options: FormOptions<TModel>): FieldTree<TModel>;
```

`FormField`, from `@angular/forms/types/_structure-chunk.d.ts`. A standalone directive, selector
`[formField]`, required signal input `formField`:

```ts
declare class FormField<T> {
    readonly field: i0.InputSignal<Field<T>>;
    readonly state: Signal<FieldState<T, string | number>>;
    // ...
    static ɵdir: i0.ɵɵDirectiveDeclaration<FormField<any>, "[formField]", ["formField"], { "field": { "alias": "formField"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
```

Template usage: `<input [formField]="jobForm.company" />`, with `FormField` in the component `imports`.

`required`, from `@angular/forms/types/signals.d.ts`:

```ts
declare function required<TValue, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, config?: BaseValidatorConfig<TValue, TPathKind> & {
    when?: NoInfer<LogicFn<TValue, boolean, TPathKind>>;
}): void;
```

`minLength`, from `@angular/forms/types/signals.d.ts`:

```ts
declare function minLength<TValue extends ValueWithLengthOrSize, TPathKind extends PathKind = PathKind.Root>(path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>, minLength: number | LogicFn<TValue, number | undefined, TPathKind>, config?: BaseValidatorConfig<TValue, TPathKind>): void;
```

`config` (`BaseValidatorConfig`, `signals.d.ts`) accepts either `message` (a string or `LogicFn`) or
`error`, never both, plus `when`.

`submit`, from `@angular/forms/types/_structure-chunk.d.ts`:

```ts
declare function submit<TModel>(form: FieldTree<TModel>, options?: NoInfer<FormSubmitOptions<unknown, TModel>>): Promise<boolean>;
declare function submit<TModel>(form: FieldTree<TModel>, action: NoInfer<FormSubmitOptions<unknown, TModel>['action']>): Promise<boolean>;

interface FormSubmitOptions<TRootModel, TSubmittedModel> {
    action: (field: FieldTree<TRootModel & TSubmittedModel>, detail: {
        root: FieldTree<TRootModel>;
        submitted: FieldTree<TSubmittedModel>;
    }) => Promise<TreeValidationResult>;
    onInvalid?: (field: FieldTree<TRootModel & TSubmittedModel>, detail: { root: FieldTree<TRootModel>; submitted: FieldTree<TSubmittedModel> }) => void;
    ignoreValidators?: 'pending' | 'none' | 'all';
}
```

Note: the second overload takes the action function directly: `await submit(jobForm, async () => { ... })`.
The action must return a `Promise` (of `TreeValidationResult`, which allows `undefined`), so an `async`
function that returns nothing is valid (`ValidationSuccess = null | undefined | void`). The returned
promise resolves to whether the submission was successful (JSDoc `@returns`). While a submission is in
progress, another `submit` call returns `false` without running the action.

### Signal Forms details, verified for Part 7

Field state (`FieldState`, `@angular/forms/types/_structure-chunk.d.ts`). Call the field to read its
state: `jobForm.company()` returns the state, `jobForm()` returns the state of the whole form. All of these
are `Signal`s:

```ts
readonly touched: Signal<boolean>;
readonly dirty: Signal<boolean>;
readonly errors: Signal<ValidationError.WithFieldTree[]>;       // this field only
readonly errorSummary: Signal<ValidationError.WithFieldTree[]>; // this field and its children
readonly valid: Signal<boolean>;    // no errors AND no pending validators
readonly invalid: Signal<boolean>;  // has errors, pending validators ignored
readonly pending: Signal<boolean>;  // async validators still running
readonly submitting: Signal<boolean>; // a submit() action is in progress
markAsTouched(options?: MarkAsTouchedOptions): void;
```

`valid()` is not `!invalid()`. The template shows an error for `touched() && invalid()`.

Error object (`ValidationError`, same file). The message is the `message` property, optional, so a
template reads `{{ error.message }}`:

```ts
interface ValidationError {
    readonly kind: string;     // 'required', 'minLength', ...
    readonly message?: string; // the text passed as { message: '...' }
}
```

`submit` behavior, read from `fesm2022/_validation_errors-chunk.mjs` (`async function submit`):

1. If the form is already `submitting()`, it returns `false` at once and does not run the action. The
   flag is set before the action's first `await`, so two submit events in a row run the action once.
   `JobAdd` relies on this for double submit and binds `[disabled]="jobForm().submitting()"`.
2. It calls `markAsTouched()` on the submitted field and all its children, so every error message shows.
3. With the default `ignoreValidators: 'pending'`, it skips the action when `invalid()` is `true` and
   calls `onInvalid` instead. `JobAdd` does not guard validity itself.
4. The action runs inside `try { ... } finally { submitting = false }` with no `catch`. A rejected
   promise in the action rejects the promise `submit` returns. `JobAdd` catches inside the action.

`FormField` on native controls (`fesm2022/signals.mjs`, `getNativeControlValue`):

- It marks the field touched on the native `blur` event.
- `<input type="date">` with a `string` model reads and writes `element.value` (`YYYY-MM-DD`). With a
  `Date` or `null` model it uses `valueAsDate`, with a `number` model `valueAsNumber`.
- `<select [formField]="jobForm.status">` type-checks against `FieldTree<JobStatus>` with no cast. The
  options are `<option [value]="status">` in a `@for` over `JOB_STATUSES`.
- It sets the native `required` attribute for a `required` field. The `<form>` has `novalidate`, so the
  browser does not block the `submit` event before Signal Forms can mark the fields as touched.

`FormRoot` (`form[formRoot]`, `@publicApi 22.0`) also exists. It sets `novalidate` and calls
`preventDefault()` and `submit()` for a form whose submit options are passed to `form()`. Part 7 does not
use it: it follows the docs example with `(submit)="onSubmit($event)"`, `event.preventDefault()` and
`submit(this.jobForm, action)`.

`minLength` skips empty values (`isEmpty`: `''`, `false`, `null`, `undefined`), so an empty role shows only
`Role is required`.

### `@angular/router`

`withComponentInputBinding`, from `@angular/router/types/router.d.ts`:

```ts
declare function withComponentInputBinding(options?: ComponentInputBindingOptions): ComponentInputBindingFeature;
```

`ComponentInputBindingOptions`, from `@angular/router/types/_router_module-chunk.d.ts`:

```ts
interface ComponentInputBindingOptions {
    queryParams?: boolean;
    unmatchedInputBehavior?: 'alwaysUndefined' | 'undefinedIfStale';
}
```

Note: the options argument is new relative to older versions. Task 5 calls it with no arguments:
`provideRouter(routes, withComponentInputBinding())`.

Route fields used in Part 5, from `@angular/router/types/_router_module-chunk.d.ts` (`interface Route`):

```ts
loadComponent?: () => Type<unknown> | Observable<Type<unknown> | DefaultExport<Type<unknown>>> | Promise<Type<unknown> | DefaultExport<Type<unknown>>>;
redirectTo?: string | RedirectFunction;
```

`provideRouter`, from `@angular/router/types/router.d.ts`:

```ts
declare function provideRouter(routes: Routes, ...features: RouterFeatures[]): EnvironmentProviders;
```

`RouterLink` and `RouterLinkActive`, from `@angular/router/types/_router_module-chunk.d.ts`:

```ts
// RouterLink
set routerLink(commandsOrUrlTree: readonly any[] | string | UrlTree | null | undefined);
// RouterLinkActive
set routerLinkActive(data: string[] | string | null | undefined);
routerLinkActiveOptions: { exact: boolean } | Partial<IsActiveMatchOptions> | null | undefined;
ariaCurrentWhenActive?: 'page' | 'step' | 'location' | 'date' | 'time' | true | false;
```

Note: `RouterLink` injects `ActivatedRoute`, which only exists when the router is provided. A component
test that renders a `routerLink` needs `provideRouter([])` in its providers, or it fails with `NG0201: No
provider found for ActivatedRoute`.

`RouterTestingHarness`, from `@angular/router/types/testing.d.ts`:

```ts
declare class RouterTestingHarness {
    static create(initialUrl?: string): Promise<RouterTestingHarness>;
    readonly fixture: ComponentFixture<{ routerOutletData: WritableSignal<unknown> }>;
    detectChanges(): void;
    get routeDebugElement(): DebugElement | null;
    get routeNativeElement(): HTMLElement | null;
    navigateByUrl(url: string): Promise<null | {}>;
    navigateByUrl<T>(url: string, requiredRoutedComponentType: Type<T>): Promise<T>;
    navigate(commands: readonly any[], extras?: NavigationExtras): Promise<null | {}>;
}
```

Note: `create(initialUrl)` navigates and waits, including lazy `loadComponent` imports, so a test can read
`routeNativeElement` right after `await RouterTestingHarness.create('/jobs/2')`.

### `@angular/common`: `DatePipe`

From `@angular/common/types/_common_module-chunk.d.ts`. A standalone pipe named `date`, imported into the
component `imports`:

```ts
declare class DatePipe implements PipeTransform {
    transform(value: Date | string | number, format?: string, timezone?: string, locale?: string): string | null;
    transform(value: null | undefined, format?: string, timezone?: string, locale?: string): null;
    static ɵpipe: i0.ɵɵPipeDeclaration<DatePipe, "date", true>;
}
```

`formatDate`, from `@angular/common/types/common.d.ts`, is the same formatter as a function. Tests use it
to compute the expected text:

```ts
declare function formatDate(value: string | number | Date, format: string, locale: string, timezone?: string): string;
```

Template usage: `{{ job.appliedOn | date: 'mediumDate' }}` renders `Nov 2, 2026` for `'2026-11-02'`.

Note: a static `class="badge"` and a `[class]` binding on the same element combine: the element gets
`badge badge-info`.

## Deviations

- Task 1 brief lists `src/app/app.config.ts` under "Modify", but no step in Task 1 changes it. It is left
  exactly as `ng new` generated it. Task 5 adds `withComponentInputBinding()`.
- `src/styles.css` adds `logs: false;` to the daisyUI plugin block, so test output stays clean.
- Task 2: the RED step failed at build time (`Could not resolve "./job-list"`), not as 3 separate test
  failures. The unit-test builder compiles all specs before Vitest runs, so a missing module stops the run.
- Task 2: `job-list.spec.ts` has a fourth test, `logs the job when Log is clicked`, which covers the event
  binding and spies on `console.log` so the output stays clean.
- Task 2: the empty-state test assigns `jobs = []` before the first `detectChanges()`. `jobs` is a plain
  property and the component is OnPush, so a later assignment would not re-render. Part 3 switches to signals.
- Task 2: `App` drops the generated `title` signal and `<router-outlet />` (with its `RouterOutlet` import).
  `app.routes.ts` and `provideRouter` stay as generated for Task 5. `app.spec.ts` now checks that the header
  and the job list render.
- Task 3: the RED step failed at build time with 15 `TS2339` errors (`filter`, `filtered`, `counts`,
  `highlightedId` missing on `JobList`, `set` missing on `Job[]`), not as 7 separate test failures. Same
  cause as Task 2: the unit-test builder type-checks every spec before Vitest runs.
- Task 3: `linkedSignal` needs explicit type arguments, `linkedSignal<StatusFilter, string | null>({ ... })`.
  With `computation: () => null` alone, TypeScript infers the value type as `null`, and
  `highlightedId.set('1')` would not compile.
- Task 3: `TestBed.tick()` is declared on `TestBedStatic` in 22.3 (`tick(): void`, `@publicApi 20.0`,
  `@angular/core/types/testing.d.ts`; `flushEffects()` is deprecated in its favor). It runs pending effects,
  so the `saves the filter` test needs no `fixture.detectChanges()`.
- Task 3: the `effect` is a field initializer (`private readonly saveFilter = effect(...)`), not a constructor
  call. Both run in an injection context.
- Task 3: the filter buttons loop over `FILTERS = ['all', ...JOB_STATUSES]`. The label is the raw value with
  the Tailwind `capitalize` class, so the first button reads `All` on screen while its text node is `all`.
- Task 3: `job-list.spec.ts` restores spies and clears `localStorage` in `afterEach`. The Part 2 Log test no
  longer calls `mockRestore()` inline. It adds an eighth new test, `says no application matches the filter
  when jobs exist`, for the second empty message.
- Task 4: the RED step failed at build time (`Could not resolve "./job-card"`, plus `TS2339` for `query` and
  `updateStatus` on `JobList`), not as 3 separate test failures. Same cause as Tasks 2 and 3.
- Task 4: the `Log` button, `logJob` and the `logs the job when Log is clicked` test are retired. The status
  `<select>` in `JobCard` is the event-binding example now. With no spies left, `job-list.spec.ts` drops
  `vi.restoreAllMocks()` from `afterEach`.
- Task 4: the `<select>` emits `statuses[select.selectedIndex]` through a template reference (`#select`). The
  options list `JOB_STATUSES` in order, so the index maps to a `JobStatus` and needs no cast.
  `select.value` is typed `string` and would not compile against `output<JobStatus>()`.
- Task 4: `SearchBox` binds its `model` with `[value]="query()"` and `(input)="query.set(search.value)"`,
  no `FormsModule`. The parent uses `<app-search-box [(query)]="query" />`, where `query` is a
  `WritableSignal<string>`.
- Task 4: `JobCard` emits `picked` from a `(click)` on the card root. A click on the status `<select>` bubbles
  to the card, so changing the status also highlights that card.
- Task 4: `job-card.spec.ts` sets the input with `fixture.componentRef.setInput('job', ...)` and subscribes to
  `statusChange` through `OutputEmitterRef.subscribe`. The test also checks that the select starts on the
  job's current status. A ninth new test, `highlights the clicked card`, checks `highlightedId()` and the
  `ring-2` class after a card click.
- Task 4 (budget ruling): `ng generate component` in 22.3.0 orders the decorator keys `imports`, `selector`,
  then `styles` and `template`/`templateUrl`. The committed `JobCard`, `SearchBox` and `StatsBar` follow
  that order. The ruling named `--inline-template --inline-style` for all three, but `JobCard` needs a
  separate `job-card.html`, so it is generated without `--inline-template`. `--style=none` replaces
  `--inline-style` because it writes no `` styles: ``, `` line. The exact commands are in `docs/typing-budget.md`.
- Task 5: the RED step failed at run time with 4 `NG04002: Cannot match any routes` errors. The spec only
  imports `appConfig` and `SEED_JOBS`, which already existed, so the build succeeded. The brief lists 3
  tests; `app.routes.spec.ts` adds a fourth, `navigating to /jobs/999 shows not found`.
- Task 5: `app.routes.spec.ts` and `app.spec.ts` configure TestBed with `appConfig.providers`, so the tests
  run the real routes and `withComponentInputBinding()`, not a copy of them.
- Task 5: `app.spec.ts` navigates to `/` before checking for `app-job-list`, because `App` now renders the
  list through `<router-outlet />`. A second test, `marks only the active header link`, navigates to
  `/jobs/new` and checks that only the `Add application` link has `btn-primary`. It fails if
  `[routerLinkActiveOptions]="{ exact: true }"` is removed from the `/` link.
- Task 5: `job-card.spec.ts` and `job-list.spec.ts` add `provideRouter([])` in `beforeEach`, because the
  card now renders a `routerLink`. `job-card.spec.ts` adds `links the company name to the detail page`,
  which checks that `[data-testid="job-link"]` has `href="/jobs/2"`.
- Task 5: the company link sits inside the card, so a click on it bubbles to the card `(click)` and emits
  `picked` before the router navigates away. This is harmless: the list is destroyed on navigation.
- Task 5: `JobDetail` reads the job with `@if (job(); as found)`, so the display markup uses `found.company`
  rather than `job().company`. The alias is `found`, not `job`, so it does not shadow the `job` signal. The `Back to list` link sits outside the `@if`, so both the found and the
  `Application not found` cases render it. The `statusClass` map is copied from `JobCard`.
- Task 5: the `''` route has no `pathMatch: 'full'`. It has no children, so it only matches the empty URL.
- Task 6: the RED step failed at build time with 3 `TS2339` errors (`jobs`, `add`, `updateStatus` missing on
  `JobsApi`), not as 6 separate test failures. Same cause as Tasks 2 to 4.
- Task 6: `job-list.html` shows `Loading applications` on `api.jobs.status() === 'loading'`, not on
  `isLoading()`. `isLoading()` is also `true` during `reloading`, so every status change would replace the
  list with the loading text until the reload finished. The test `updateStatus saves the status and reloads
  the list` checks that the cards stay on screen while the reload is pending, and it fails with
  `isLoading()`. The detail page uses `job.isLoading()`, because it never reloads.
- Task 6: `JobList.filtered` and `JobList.counts` read `this.api.jobs.hasValue() ? this.jobs() : []`, so they
  return an empty list and zero counts in the error state instead of throwing.
- Task 6: `JobList` exposes the service as `protected readonly api = inject(JobsApi)`, so the template reads
  `api.jobs.status()` and `api.jobs.error()`. `jobs` is `this.api.jobs.value`.
- Task 6: `JobsApi.job(id)` has no written return type. TypeScript infers `HttpResourceRef<Job | undefined>`,
  which matches the brief.
- Task 6: `job-detail.html` branches `@if (job.isLoading())`, `@else if (job.error())`, then
  `@else if (job.value(); as found)`. The `error()` branch comes before `value()` is read, and covers 404.
- Task 6: the error alert reads `Could not reach the API. Run <code>npm start</code> and reload the page.`
- Task 6: `seed-jobs.ts` is deleted. `job-card.spec.ts`, `job-list.spec.ts`, `jobs-api.spec.ts` and
  `app.routes.spec.ts` define local job arrays. `app.spec.ts` flushes `GET /jobs` with `[]`. The Part 5 list
  test `updateStatus changes one job` is replaced by `updateStatus saves the status and reloads the list`.
- Task 6: the manual check ran against json-server instead of a browser: `PATCH /jobs/1` with
  `{"status":"offer"}` returned the updated job, a following `GET /jobs/1` returned `"status": "offer"`, and
  `db.json` on disk held the change. json-server sends `Access-Control-Allow-Origin: *` and allows `PATCH`,
  so the dev server on port 4200 can call it. `db.json` was restored with `git checkout db.json`.
- Task 6 (review fix): Angular does not handle a promise returned from a template event handler. When
  `(statusChange)="updateStatus(job.id, $event)"` returns a promise that rejects, the result is an unhandled
  rejection with no feedback for the user, unless the handler catches it. `JobList.updateStatus` is now
  `async ... : Promise<void>`. It clears `saveError`, awaits `JobsApi.updateStatus` inside `try`, and in
  `catch` sets `saveError` to `Could not save the change. Is the API running?`. `job-list.html` shows that
  message in an `alert alert-warning` (`data-testid="save-error"`) above the list, and the list stays
  visible. `JobsApi` still rejects, so each caller decides how to report a failure.
- Task 7: the RED step failed at build time with `TS2339: Property 'jobForm' does not exist on type
  'JobAdd'`, not as 4 separate test failures. Same cause as Tasks 2 to 4 and 6.
- Task 7: `job-add.spec.ts` has 6 tests. Beyond the 4 in the brief it adds `shows a message when saving
  fails` (controller decision) and `shows the length message for a one-letter role`, which covers the
  `minLength` message.
- Task 7: the spec renders `JobAdd` through `RouterTestingHarness.create('/jobs/new')` with
  `provideRouter([{ path: '', children: [] }, { path: 'jobs/new', component: JobAdd }])`, so `router.url`
  starts at `/jobs/new`. `JobsApi` is a test double, `{ add }`, where `add` is a `vi.fn` that returns a
  promise the test resolves or rejects.
- Task 7: the navigation test waits with `vi.waitFor(() => expect(router.url).toBe('/'))`. The navigation
  starts in a microtask after `add` resolves, so a single `whenStable()` can return before it begins.
- Task 7: `JobAdd` injects `JobsApi`, which creates the `jobs` `httpResource`, so opening `/jobs/new`
  sends `GET /jobs`. `app.routes.spec.ts` (`navigating to /jobs/new shows the add page`) and `app.spec.ts`
  (`marks only the active header link`) now flush that request. Their assertions are unchanged.
- Task 7: each field shows its errors with `@if (field().touched() && field().invalid())` around a
  `@for (error of field().errors(); track error.kind)`, so the error elements are `<span>`s (phrasing
  content, valid inside the wrapping `<label class="fieldset">`).
- Task 7: each field is wrapped in `<label class="fieldset">` with a `<span class="fieldset-legend">`, so the
  input needs no `id` and `for`. daisyUI 5 has no `form-control` class.
- Task 7: the submit button has no `type` attribute. A `<button>` inside a `<form>` is a submit button by
  default, and without `type="submit"` Prettier keeps the opening tag on one line.
- Task 7: the heading line is unchanged from Part 5 (`mx-auto max-w-3xl p-6`), and the form sits below it in
  `<main class="mx-auto max-w-3xl px-6 pb-6">`.
- Task 7: `appliedOn` defaults to `formatDate(new Date(), 'yyyy-MM-dd', 'en-US')` from `@angular/common`,
  which formats in local time. `toISOString()` would use UTC and can be off by a day.
- Task 7: the submit action clears `saveError`, awaits `api.add(this.model())`, then
  `router.navigateByUrl('/')`, inside one `try`. On a rejection it sets `saveError` to `Could not save the
  application. Is the API running?`, and the page keeps the entered values.
