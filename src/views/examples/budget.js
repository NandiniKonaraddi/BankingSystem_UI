import React, { useState, useEffect } from "react";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  Container,
  Row,
  Col,
  Badge,
  Alert,
  Progress,
} from "reactstrap";
import UserHeader from "components/Headers/UserHeader.js";
import Rootservice from "components/service/Rootservice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Budget categories with icons and colors
const BUDGET_CATEGORIES = [
  { name: "Groceries", icon: "fa-shopping-cart", color: "success", limit: 10000 },
  { name: "Movie", icon: "fa-film", color: "info", limit: 5000 },
  { name: "Shopping", icon: "fa-shopping-bag", color: "warning", limit: 15000 },
  { name: "House Rent", icon: "fa-home", color: "danger", limit: 25000 },
  { name: "Utilities", icon: "fa-bolt", color: "primary", limit: 5000 },
  { name: "Transportation", icon: "fa-car", color: "secondary", limit: 8000 },
];

const Budget = () => {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [bankAccount, setBankAccount] = useState("SBI Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [balance, setBalance] = useState("");
  const [account, setAccountType] = useState("Saving Account");
  const [isLoading, setIsLoading] = useState(false);
  const [budgetSpending, setBudgetSpending] = useState({});

  // Set default date
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setDate(today);

    // Simulate some budget spending data
    setBudgetSpending({
      Groceries: 4500,
      Movie: 2500,
      Shopping: 8000,
      "House Rent": 15000,
      Utilities: 2000,
      Transportation: 3500,
    });
  }, []);

  const handleChangeBankAccount = async (e) => {
    const selectedBankAccount = e.target.value;
    setAccountType(selectedBankAccount);
    setMessage("");

    try {
      const response = await Rootservice.getTransaction({
        bankAccount,
        selectedBankAccount,
      });
      setAccountNumber(response.data.accountNumber);
      setBankAccount(response.data.bankAccount);
      setBalance(response.data.amount);
    } catch (error) {
      setMessage("Account not found. Please create an account first.");
      setAccountNumber("");
      setBalance("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!accountNumber) {
      setMessage("Please select an account type first.");
      return;
    }

    const amountNum = parseFloat(amount);

    if (amountNum <= 0) {
      setMessage("Please enter a valid amount");
      return;
    }

    if (amountNum > parseFloat(balance)) {
      setMessage("Insufficient balance for this payment");
      return;
    }

    // Check budget limit
    const categoryData = BUDGET_CATEGORIES.find((c) => c.name === category);
    const currentSpending = budgetSpending[category] || 0;
    const newSpending = currentSpending + amountNum;

    if (categoryData && newSpending > categoryData.limit) {
      const warningMessage = `Warning: This payment will exceed your ${category} budget limit of ${formatCurrency(categoryData.limit)}. Current spending: ${formatCurrency(currentSpending)}`;
      if (!window.confirm(warningMessage + "\n\nDo you want to continue?")) {
        return;
      }
    }

    setIsLoading(true);

    try {
      await Rootservice.deposit({
        amount: amountNum,
        date,
        category,
        description,
        bankAccount,
        account,
        accountNumber,
        transactionType: "Debit",
      });

      toast.success(`Payment of ${formatCurrency(amountNum)} successful!`);

      // Update local state
      setBalance(parseFloat(balance) - amountNum);
      setBudgetSpending((prev) => ({
        ...prev,
        [category]: (prev[category] || 0) + amountNum,
      }));

      // Reset form
      setAmount("");
      setDescription("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Payment failed");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(value || 0);
  };

  const getBudgetProgress = (categoryName) => {
    const cat = BUDGET_CATEGORIES.find((c) => c.name === categoryName);
    if (!cat) return 0;
    const spent = budgetSpending[categoryName] || 0;
    return Math.min((spent / cat.limit) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 90) return "danger";
    if (percentage >= 70) return "warning";
    return "success";
  };

  return (
    <div>
      <UserHeader />
      <Container className="mt--7" fluid>
        <Row>
          {/* Budget Overview Cards */}
          <Col className="order-xl-2 mb-5 mb-xl-0" xl="4">
            <Card className="shadow">
              <CardHeader className="border-0">
                <h3 className="mb-0">
                  <i className="ni ni-chart-pie-35 mr-2"></i>
                  Budget Overview
                </h3>
              </CardHeader>
              <CardBody>
                {BUDGET_CATEGORIES.map((cat) => {
                  const spent = budgetSpending[cat.name] || 0;
                  const progress = getBudgetProgress(cat.name);
                  const remaining = cat.limit - spent;

                  return (
                    <div key={cat.name} className="mb-4">
                      <div className="d-flex justify-content-between mb-2">
                        <span>
                          <i className={`fas ${cat.icon} mr-2 text-${cat.color}`}></i>
                          {cat.name}
                        </span>
                        <span className="text-muted">
                          {formatCurrency(spent)} / {formatCurrency(cat.limit)}
                        </span>
                      </div>
                      <Progress
                        value={progress}
                        color={getProgressColor(progress)}
                        style={{ height: "8px" }}
                      />
                      <small
                        className={`text-${remaining >= 0 ? "muted" : "danger"}`}
                      >
                        {remaining >= 0
                          ? `${formatCurrency(remaining)} remaining`
                          : `${formatCurrency(Math.abs(remaining))} over budget!`}
                      </small>
                    </div>
                  );
                })}
                <hr />
                <div className="text-center">
                  <h5 className="text-muted">Total Monthly Budget</h5>
                  <h3>
                    {formatCurrency(
                      BUDGET_CATEGORIES.reduce((sum, c) => sum + c.limit, 0)
                    )}
                  </h3>
                  <h5 className="text-muted mt-3">Total Spent</h5>
                  <h3 className="text-warning">
                    {formatCurrency(
                      Object.values(budgetSpending).reduce((sum, v) => sum + v, 0)
                    )}
                  </h3>
                </div>
              </CardBody>
            </Card>
          </Col>

          {/* Payment Form */}
          <Col className="order-xl-1" xl="8">
            <Card className="bg-secondary shadow">
              <CardHeader className="bg-white border-0">
                <Row className="align-items-center">
                  <Col xs="8">
                    <h3 className="mb-0">
                      <i className="ni ni-money-coins mr-2"></i>
                      Make a Payment
                    </h3>
                  </Col>
                  <Col className="text-right" xs="4">
                    {balance && (
                      <Badge color="success" className="p-2">
                        Balance: {formatCurrency(balance)}
                      </Badge>
                    )}
                  </Col>
                </Row>
              </CardHeader>
              <CardBody>
                <Form onSubmit={handleSubmit}>
                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-building mr-2"></i>
                    Select Account
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-bankaccount">
                            Bank
                          </label>
                          <select
                            className="form-control"
                            id="input-bankaccount"
                            value={bankAccount}
                            onChange={(e) => setBankAccount(e.target.value)}
                          >
                            <option value="SBI Bank">SBI Bank</option>
                            <option value="HDFC Bank">HDFC Bank</option>
                            <option value="ICICI Bank">ICICI Bank</option>
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-account">
                            Account Type
                          </label>
                          <select
                            className="form-control"
                            id="input-account"
                            value={account}
                            onChange={handleChangeBankAccount}
                          >
                            <option value="Saving Account">Saving Account</option>
                            <option value="Current Account">Current Account</option>
                          </select>
                        </FormGroup>
                      </Col>
                    </Row>
                    {accountNumber && (
                      <Row>
                        <Col lg="6">
                          <FormGroup>
                            <label className="form-control-label">
                              Account Number
                            </label>
                            <Input
                              className="form-control-alternative"
                              type="text"
                              value={accountNumber}
                              disabled
                              style={{ backgroundColor: "#f7f7f7" }}
                            />
                          </FormGroup>
                        </Col>
                        <Col lg="6">
                          <FormGroup>
                            <label className="form-control-label">
                              Available Balance
                            </label>
                            <Input
                              className="form-control-alternative"
                              type="text"
                              value={formatCurrency(balance)}
                              disabled
                              style={{ backgroundColor: "#f7f7f7", color: "#2dce89" }}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    )}
                  </div>

                  <hr className="my-4" />

                  <h6 className="heading-small text-muted mb-4">
                    <i className="ni ni-paper-diploma mr-2"></i>
                    Payment Details
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-category">
                            Category
                          </label>
                          <select
                            className="form-control"
                            id="input-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                          >
                            {BUDGET_CATEGORIES.map((cat) => (
                              <option key={cat.name} value={cat.name}>
                                {cat.name} (Limit: {formatCurrency(cat.limit)})
                              </option>
                            ))}
                          </select>
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-amount">
                            Amount (INR) *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-amount"
                            placeholder="Enter payment amount"
                            type="number"
                            min="1"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-date">
                            Date *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-date"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="input-description">
                            Description *
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="input-description"
                            placeholder="What is this payment for?"
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>

                  {message && (
                    <Alert color="danger" className="mx-4">
                      <i className="fas fa-exclamation-triangle mr-2"></i>
                      {message}
                    </Alert>
                  )}

                  <hr className="my-4" />

                  <Row>
                    <Col className="text-center" xs="12">
                      <Button
                        color="primary"
                        type="submit"
                        size="lg"
                        disabled={isLoading || !accountNumber}
                      >
                        {isLoading ? (
                          <>
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Processing...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-credit-card mr-2"></i>
                            Make Payment
                          </>
                        )}
                      </Button>
                    </Col>
                  </Row>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Budget;
