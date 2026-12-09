// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Lampy (lam) - VI OIG, etap III

    Obserwacje:
    1. Lampy świecą pod kątem 90 stopni, więc między sąsiednimi lampami odległymi o d nieoświetlony
       jest trójkąt o podstawie d i wysokości d / 2 - pole d^2 / 4.
    2. Luka podzielona k - 1 dodatkowymi lampami na k części ma pole co najmniej k * (d / k)^2 / 4
       = d^2 / (4k) (równe części są najlepsze).
    3. Zysk z kolejnej lampy w luce, d^2 / (k (k + 1)), maleje z k (funkcja wypukła), więc
       zachłannie K razy dokładamy lampę tam, gdzie zysk jest największy (kolejka priorytetowa).
    Złożoność: O((N + K) log N).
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
    int n, k;
    long long D;
    cin >> n >> k >> D;
    vector<long long> p(n);
    for(auto &x : p) cin >> x;
    vector<long double> d2(n - 1);
    vector<long long> cz(n - 1, 1); // na ile części podzielona jest luka
    priority_queue<pair<long double, int>> pq; // (zysk z kolejnej lampy, luka)
    for(int i = 0; i + 1 < n; i++){
        long double d = p[i + 1] - p[i];
        d2[i] = d * d;
        pq.push({d2[i] / 2, i});
    }
    for(int j = 0; j < k && !pq.empty(); j++){
        int i = pq.top().second;
        pq.pop();
        cz[i]++;
        pq.push({d2[i] / ((long double)cz[i] * (cz[i] + 1)), i});
    }
    long double wynik = 0;
    for(int i = 0; i + 1 < n; i++) wynik += d2[i] / cz[i];
    cout << fixed << setprecision(9) << (double)(wynik / 4) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
