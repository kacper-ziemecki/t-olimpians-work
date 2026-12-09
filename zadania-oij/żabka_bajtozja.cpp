// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żabka Bajtozja (zab) - II OIG, etap II

    Obserwacje:
    1. Żabka może przeskakiwać między kamieniami odległymi o co najwyżej s - BFS po
       grafie kamieni (O(n^2) krawędzi sprawdzanych w liczbach całkowitych: dx^2 + dy^2 <= s^2,
       do 8 * 10^18, więc long long).
    2. Z osiągalnego kamienia q najdalej od startu p wskoczy do wody, skacząc o s
       wzdłuż półprostej p -> q: odległość dist(p, q) + s.
    3. Wynik to maksimum tej wartości po osiągalnych kamieniach (w tym samym p).
    Złożoność: O(n^2).
*/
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

void solve(){
    int n, p;
    long long s;
    cin >> n >> p >> s;
    vector<long long> x(n + 1), y(n + 1);
    for(int i = 1; i <= n; i++) cin >> x[i] >> y[i];
    auto d2 = [&](int a, int b){
        return (x[a] - x[b]) * (x[a] - x[b]) + (y[a] - y[b]) * (y[a] - y[b]);
    };
    vector<char> odw(n + 1, 0);
    vector<int> kol = {p};
    odw[p] = 1;
    long long naj = 0; // największy kwadrat odległości osiągalnego kamienia od p
    for(size_t q = 0; q < kol.size(); q++){
        int a = kol[q];
        naj = max(naj, d2(a, p));
        for(int b = 1; b <= n; b++)
            if(!odw[b] && d2(a, b) <= s * s){
                odw[b] = 1;
                kol.pb(b);
            }
    }
    cout << fixed << setprecision(3) << (double)(sqrtl((long double)naj) + s) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
