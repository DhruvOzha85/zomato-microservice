import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "./ui/Primitives";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf6f0] px-6 text-center text-[#28232d]">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e86d51]/15 text-[#e86d51]">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="font-editorial text-3xl">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-[#5a5260]">
            {this.state.error?.message || "An unexpected UI error occurred."}
          </p>
          <Button className="mt-6" onClick={() => window.location.reload()}>
            <RotateCcw className="h-4 w-4" /> Reload application
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
