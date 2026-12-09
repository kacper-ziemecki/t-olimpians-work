// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Statki kosmiczne (sta) - II OIG, etap II

    Obserwacje:
    1. Zasięg rakiety to b x + k y + z w, a najlepszy M = b max1 + k max2 + z max3.
       Warunek "większy niż połowa M" zapisujemy w liczbach całkowitych:
       2 (b x + k y + z w) > M (wartości do 6 * 10^18 mieszczą się w long long).
    2. Przeglądamy wszystkie pary (x, y) z dwóch pierwszych fabryk (do 10^6 par);
       potrzebne w spełniają 2 z w > M - 2 b x - 2 k y, więc liczymy je wyszukiwaniem
       binarnym w posortowanej tablicy wartości 2 z w.
    Złożoność: O(n1 n2 log n3 + n3 log n3).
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
    long long b, k, z;
    cin >> b >> k >> z;
    vector<long long> f[3];
    for(int i = 0; i < 3; i++){
        int m;
        cin >> m;
        f[i].resize(m);
        for(auto &v : f[i]) cin >> v;
    }
    long long M = b * *max_element(f[0].begin(), f[0].end())
                + k * *max_element(f[1].begin(), f[1].end())
                + z * *max_element(f[2].begin(), f[2].end());
    vector<long long> c; // podwojone zasięgi modułów trzeciej fabryki
    for(long long w : f[2]) c.pb(2 * z * w);
    sort(c.begin(), c.end());
    long long wynik = 0;
    for(long long x : f[0])
        for(long long y : f[1]){
            long long R = M - 2 * b * x - 2 * k * y; // potrzebujemy 2 z w > R
            wynik += c.end() - upper_bound(c.begin(), c.end(), R);
        }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
