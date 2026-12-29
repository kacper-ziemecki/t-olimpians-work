// naj[i] = najkrótszy szablon dla pierwszych i liter. To albo i, albo szablon najdłuższego prefikso-sufiksu (z KMP),
// o ile jego ostatnie przyłożenie kończy się na tyle blisko, że nie zostaje dziura.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    cin >> s;
    int n = s.size();
    s = ' ' + s;
    vector<int> p(n + 1, 0), naj(n + 1, 0), ostatni(n + 1, 0);   // ostatni[d]: najdłuższy dotąd prefiks z szablonem długości d
    for (int i = 1; i <= n; i++) {
        if (i > 1) {
            int k = p[i - 1];
            while (k > 0 && s[k + 1] != s[i]) k = p[k];
            p[i] = k + (s[k + 1] == s[i] ? 1 : 0);
        }
        int d = naj[p[i]];
        naj[i] = (d > 0 && ostatni[d] >= i - d) ? d : i;
        ostatni[naj[i]] = i;
    }
    cout << naj[n] << "\n";
    return 0;
}
