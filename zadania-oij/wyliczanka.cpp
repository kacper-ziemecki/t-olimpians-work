// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wyliczanka (wyl) - Letni obóz treningowy OIJ 2020, dzień 4

    Obserwacje:
    1. Trzymamy dzieci w kółku jako listę w kolejności numerów. Jeśli zaczyna dziecko na pozycji s
       (m dzieci w kółku), to odpada dziecko na pozycji e = (s + X) mod m (X-te klepnięte po s).
    2. Następne zaczyna dziecko stojące za odpadającym - po usunięciu wskakuje ono na pozycję e,
       więc s = e mod (m - 1).
    3. Potrzebujemy k-tego istniejącego elementu i usuwania - drzewo Fenwicka z wyszukiwaniem
       binarnym po bitach (pamięć 64 MB - sama tablica int).
    Złożoność: O(N log N).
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

int n, LOG;
vector<int> fw;

int kth(int k){ // k-ty (od 1) wciąż obecny numer
    int pos = 0;
    for(int pw = LOG; pw > 0; pw >>= 1)
        if(pos + pw <= n && fw[pos + pw] < k){ pos += pw; k -= fw[pos]; }
    return pos + 1;
}
void removeAt(int i){ for(; i <= n; i += i & -i) fw[i]--; }

void solve(){
    cin >> n;
    fw.assign(n + 1, 0);
    for(int i = 1; i <= n; i++){ // Fenwick z samych jedynek w O(n)
        fw[i]++;
        int j = i + (i & -i);
        if(j <= n) fw[j] += fw[i];
    }
    LOG = 1;
    while(LOG * 2 <= n) LOG *= 2;

    long long s = 0;
    string out;
    out.reserve(8 * n);
    for(int m = n; m >= 1; m--){
        long long x;
        cin >> x;
        long long e = (s + x) % m; // pozycja odpadającego (od 0)
        int child = kth(e + 1);
        removeAt(child);
        out += to_string(child);
        out += (m > 1 ? ' ' : '\n');
        if(m > 1) s = e % (m - 1); // zaczyna następny za odpadającym
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
