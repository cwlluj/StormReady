#include "httplib.h"
#include <iostream>
#include <string>

using namespace std;

int countReady(const string& boxes) {
    int done = 0;

    for (int i = 0; i < boxes.size(); i++) {
        if (boxes[i] == '1') {
            done = done + 1;
        }
    }

    return done;
}

string showMessage(int done, int total) {
    if (done == total) {
        return "All packed! Your household is ready.";
    } else if (done == 1) {
        return "Great start! A long way to go, but every step keeps you safer.";
    } else if (done == 2) {
        return "Nice! Two down, keep building that readiness.";
    } else if (done == 3) {
        return "Keep going! You're making steady progress.";
    } else if (done == 4) {
        return "Almost halfway there! Keep checking those boxes.";
    } else if (done == 5) {
        return "Halfway done! You're on the right track.";
    } else if (done == 6) {
        return "Past the halfway mark! Keep the momentum going.";
    } else if (done == 7) {
        return "Getting closer! Just a few more steps to full readiness.";
    } else if (done == 8) {
        return "Almost there! Only two left to go.";
    } else if (done == 9) {
        return "One last step! Finish strong.";
    } else {
        return "Not ready yet. Start packing your kit.";
    }
}

int waterNeeded(int members){
    return members * 3;
}

int foodNeeded(int members){
    return members * 9;
}

int flashlightNeeded(int members){
    return members *1;
}

int main() {
    httplib::Server svr;

    svr.set_default_headers({{"Access-Control-Allow-Origin", "*"}});

    svr.Get("/api/hello", [](const httplib::Request&, httplib::Response& res) {
        res.set_content("Hello from C++!", "text/plain");
    });

    svr.Get("/api/count", [](const httplib::Request& req, httplib::Response& res) {
        string boxes = req.get_param_value("boxes");
        int done = countReady(boxes);
        res.set_content(std::to_string(done), "text/plain");
    });

    svr.Get("/api/message", [](const httplib::Request& req, httplib::Response& res) {
        string boxes = req.get_param_value("boxes");
        int done = countReady(boxes);
        int total = boxes.size();
        res.set_content(showMessage(done, total), "text/plain; charset=utf-8");
    });

    svr.Get("/api/supplies", [](const httplib::Request& req, httplib::Response& res){
        int members = atoi(req.get_param_value("members").c_str());

        if (members < 1){
            members = 1;
        }
        if (members > 20){
            members = 20;
        }

        string answer = to_string(waterNeeded(members)) + "," + to_string(foodNeeded(members)) + "," + to_string(flashlightNeeded(members));

        res.set_content(answer, "text/plain");
    });

    svr.set_mount_point("/", ".");
    
    cout << "Server running at http://127.0.0.1:8080\n";
    svr.listen("127.0.0.1", 8080);
}