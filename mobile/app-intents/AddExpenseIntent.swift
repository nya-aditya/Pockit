import AppIntents
import Foundation
internal import ExpoAppIntents

@available(iOS 16.4, *)
enum ExpenseCategoryEnum: String, AppEnum {
  case food = "Food"
  case travel = "Travel"
  case shopping = "Shopping"
  case education = "Education"
  case health = "Health"
  case bills = "Bills"
  case entertainment = "Entertainment"
  case other = "Other"

  static let typeDisplayRepresentation = TypeDisplayRepresentation(name: "Category")

  static let caseDisplayRepresentations: [ExpenseCategoryEnum: DisplayRepresentation] = [
    .food: DisplayRepresentation(title: "Food"),
    .travel: DisplayRepresentation(title: "Travel"),
    .shopping: DisplayRepresentation(title: "Shopping"),
    .education: DisplayRepresentation(title: "Education"),
    .health: DisplayRepresentation(title: "Health"),
    .bills: DisplayRepresentation(title: "Bills"),
    .entertainment: DisplayRepresentation(title: "Entertainment"),
    .other: DisplayRepresentation(title: "Other"),
  ]
}

private enum PockitIntentError: Error, CustomLocalizedStringResourceConvertible {
  case invalidAmount
  case invalidURL
  case serverError(String)
  case networkFailure

  var localizedStringResource: LocalizedStringResource {
    switch self {
    case .invalidAmount:
      return "Amount must be greater than zero."
    case .invalidURL:
      return "Pockit API URL is invalid."
    case .serverError(let message):
      return "\(message)"
    case .networkFailure:
      return "Couldn't save expense. Please try again."
    }
  }
}

private struct ExpenseAPIErrorResponse: Decodable {
  struct Detail: Decodable {
    let message: String?
  }
  let error: Detail?
}

@available(iOS 16.4, *)
struct AddExpenseIntent: AppIntent {
  static let title: LocalizedStringResource = "Add Expense"
  static let description = IntentDescription("Quickly record an expense in Pockit.")
  static let openAppWhenRun: Bool = false

  @Parameter(
    title: "Amount",
    description: "Expense amount in rupees (INR)."
  )
  var amount: Double

  @Parameter(
    title: "Category",
    description: "Expense category."
  )
  var category: ExpenseCategoryEnum

  @Parameter(title: "Merchant")
  var merchant: String?

  @Parameter(title: "Payment Method")
  var paymentMethod: String?

  @Parameter(title: "Note")
  var note: String?

  static var parameterSummary: some ParameterSummary {
    Summary("Add ₹\(\.$amount) to \(\.$category)") {
      \.$merchant
      \.$paymentMethod
      \.$note
    }
  }

  private static func resolveBaseURL() -> String {
    if let override = UserDefaults.standard.string(forKey: "pockit.apiBaseUrl"),
       !override.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
      return override.trimmingCharacters(in: .whitespacesAndNewlines)
        .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    }
    if let plistURL = Bundle.main.object(forInfoDictionaryKey: "PockitAPIBaseURL") as? String,
       !plistURL.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
      return plistURL.trimmingCharacters(in: .whitespacesAndNewlines)
        .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    }
    return "http://localhost:3000"
  }

  private static func formatAmount(_ value: Double) -> String {
    if value.rounded() == value {
      return String(format: "%.0f", value)
    }
    return String(format: "%.2f", value)
  }

  func perform() async throws -> some IntentResult & ProvidesDialog {
    guard amount.isFinite, amount > 0, amount <= 9_999_999_999.99 else {
      throw PockitIntentError.invalidAmount
    }

    let roundedAmount = (amount * 100).rounded() / 100
    guard let url = URL(string: "\(Self.resolveBaseURL())/api/expenses") else {
      throw PockitIntentError.invalidURL
    }

    var body: [String: Any] = [
      "amount": roundedAmount,
      "category": category.rawValue,
    ]
    if let merchant = merchant?.trimmingCharacters(in: .whitespacesAndNewlines), !merchant.isEmpty {
      body["merchant"] = merchant
    }
    if let paymentMethod = paymentMethod?.trimmingCharacters(in: .whitespacesAndNewlines),
       !paymentMethod.isEmpty {
      body["paymentMethod"] = paymentMethod
    }
    if let note = note?.trimmingCharacters(in: .whitespacesAndNewlines), !note.isEmpty {
      body["note"] = note
    }

    var request = URLRequest(url: url)
    request.httpMethod = "POST"
    request.timeoutInterval = 15
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = try JSONSerialization.data(withJSONObject: body)

    let data: Data
    let response: URLResponse
    do {
      (data, response) = try await URLSession.shared.data(for: request)
    } catch {
      throw PockitIntentError.networkFailure
    }

    guard let http = response as? HTTPURLResponse else {
      throw PockitIntentError.networkFailure
    }

    guard (200...299).contains(http.statusCode) else {
      if let apiError = try? JSONDecoder().decode(ExpenseAPIErrorResponse.self, from: data),
         let message = apiError.error?.message,
         !message.isEmpty {
        throw PockitIntentError.serverError(message)
      }
      throw PockitIntentError.serverError("Couldn't save expense. Please try again.")
    }

    await AppIntentDispatcher.shared.dispatch(
      name: "expenseCreated",
      params: [
        "amount": .double(roundedAmount),
        "category": .string(category.rawValue),
      ]
    )

    let formatted = Self.formatAmount(roundedAmount)
    return .result(dialog: "Added ₹\(formatted) to \(category.rawValue).")
  }
}

@available(iOS 16.4, *)
struct PockitShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: AddExpenseIntent(),
      phrases: [
        "Add an expense in \(.applicationName)",
        "Log spending in \(.applicationName)",
        "Add a \(\.$category) expense in \(.applicationName)",
      ],
      shortTitle: "Add Expense",
      systemImageName: "plus.circle.fill"
    )
  }
}
