// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Budujemy palindrom od obu koncow: slowa z lewej dopasowujemy do odwroconych slow z prawej.
// 2. Wazne jest tylko, ktore slowa zostaly (l..r) i jaka niedopasowana reszta wystaje z lewej albo z prawej.
// 3. Jesli reszta wystaje z lewej, dokladamy slowo z prawej, w przeciwnym razie z lewej. Kolejnosc jest
//    wymuszona, wiec kazdy wybor liczymy dokladnie raz.
// 4. Reszta jest fragmentem jednego slowa, wiec stanow jest malo i wystarczy rekurencja z pamietaniem.
// 5. Gdy skoncza sie slowa, reszta musi sama byc palindromem.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

int n;
vector<string> s[2];
map<tuple<int, int, bool, string>, long long> pam;

// slowa l..r do wybrania, reszta wystaje z lewej (zLewej) albo z prawej strony
long long licz(int l, int r, bool zLewej, const string &reszta){
    if(l > r) return equal(reszta.begin(), reszta.end(), reszta.rbegin());
    auto stan = make_tuple(l, r, zLewej, reszta);
    auto it = pam.find(stan);
    if(it != pam.end()) return it->second;

    long long wyn = 0;
    int a = reszta.size();
    for(int c = 0; c < 2; c++){
        const string &w = s[c][zLewej ? r : l];
        int b = w.size(), m = min(a, b);
        bool ok = true;
        // poczatek jednego slowa musi sie zgadzac z odwroconym koncem drugiego
        for(int i = 0; i < m; i++)
            ok &= zLewej ? reszta[i] == w[b - 1 - i] : w[i] == reszta[a - 1 - i];
        if(!ok) continue;
        if(zLewej){
            if(b <= a) wyn += licz(l, r - 1, true, reszta.substr(b));
            else wyn += licz(l, r - 1, false, w.substr(0, b - a));
        }
        else{
            if(b <= a) wyn += licz(l + 1, r, false, reszta.substr(0, a - b));
            else wyn += licz(l + 1, r, true, w.substr(a));
        }
    }
    return pam[stan] = wyn;
}

void solve(){
    string t;
    getline(cin, t);
    n = stoi(t);
    for(int c = 0; c < 2; c++)
        for(int i = 0; i < n; i++){
            getline(cin, t);            // slowo moze byc puste
            while(!t.empty() && !isalpha(t.back())) t.pop_back();
            s[c].pb(t);
        }
    cout << licz(0, n - 1, false, "") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
