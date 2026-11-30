import type {
	CategorisableTransaction,
	PayeeCashTransaction,
	SecurityTransaction,
	SubcategorisableTransaction,
} from "~/transactions/types";
import type {
	PersistedScheduledTransaction,
	ScheduledTransaction,
} from "~/schedules/types";
import { lightFormat, parseISO, startOfDay } from "date-fns";
import type CategoryModel from "~/categories/models/category";
import type PayeeModel from "~/payees/models/payee";
import type SecurityModel from "~/securities/models/security";
import angular from "angular";

export default class ScheduleModel {
	public constructor(
		private readonly $http: angular.IHttpService,
		private readonly payeeModel: PayeeModel,
		private readonly categoryModel: CategoryModel,
		private readonly securityModel: SecurityModel,
	) {}

	// Returns the API path
	public path(id?: number): string {
		return `/schedules${undefined === id ? "" : `/${id}`}`;
	}

	// Retrieves all schedules
	public all(): angular.IPromise<ScheduledTransaction[]> {
		return this.$http
			.get(this.path())
			.then(
				(
					response: angular.IHttpResponse<PersistedScheduledTransaction[]>,
				): ScheduledTransaction[] => response.data.map(this.parse.bind(this)),
			);
	}

	// Saves a schedule
	public save(
		schedule: ScheduledTransaction,
	): angular.IPromise<ScheduledTransaction> {
		// If the payee, category, subcategory or security are new; flush the $http cache
		if ("string" === typeof (schedule as PayeeCashTransaction).payee) {
			this.payeeModel.flush();
		}

		if (
			"string" === typeof (schedule as CategorisableTransaction).category ||
			"string" === typeof (schedule as SubcategorisableTransaction).subcategory
		) {
			this.categoryModel.flush();
		}

		if ("string" === typeof (schedule as SecurityTransaction).security) {
			this.securityModel.flush();
		}

		return this.$http({
			method: null === schedule.id ? "POST" : "PATCH",
			url: this.path(schedule.id ?? undefined),
			data: this.stringify(schedule),
		}).then(
			(
				response: angular.IHttpResponse<PersistedScheduledTransaction>,
			): ScheduledTransaction => this.parse(response.data),
		);
	}

	// Deletes a schedule
	public destroy(schedule: ScheduledTransaction): angular.IHttpPromise<void> {
		return this.$http.delete(this.path(Number(schedule.id)));
	}

	// Performs post-processing after parsing from JSON
	private parse(schedule: PersistedScheduledTransaction): ScheduledTransaction {
		// Convert the next due date from a string ("yyyy-MM-dd") to a native JS date
		return {
			...schedule,
			next_due_date: startOfDay(parseISO(schedule.next_due_date)),
		};
	}

	// Performs pre-processing before stringifying from JSON
	private stringify(
		schedule: ScheduledTransaction,
	): PersistedScheduledTransaction {
		// To avoid timezone issue, convert the native JS date back to a string ("yyyy-MM-dd") before saving
		const scheduleCopy = angular.copy(
			schedule,
		) as unknown as PersistedScheduledTransaction;

		scheduleCopy.next_due_date = lightFormat(
			schedule.next_due_date,
			"yyyy-MM-dd",
		);

		return scheduleCopy;
	}
}

ScheduleModel.$inject = [
	"$http",
	"payeeModel",
	"categoryModel",
	"securityModel",
];
