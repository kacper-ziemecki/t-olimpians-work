// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczbowy proces (lic) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Ciąg n -> n + f(n)^2 jest ściśle rosnący, a krok to co najwyżej 90^2 = 8100
       (liczby <= 5 * 10^9 mają <= 10 cyfr). Wyrazów <= 5 * 10^9 jest kilka milionów.
    2. Zapamiętanie ich wszystkich (long long) nie mieści się wygodnie w 64 MB, więc odpowiadamy
       offline: sortujemy zapytania i generujemy ciąg raz, przesuwając wskaźnik po zapytaniach.
    3. Liczba M jest w ciągu <=> jakiś wyraz jest równy M (po dojściu do wyrazu >= M wiemy na pewno).
    Złożoność: O(liczba wyrazów * 10 + Q log Q).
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

long long f(long long n){ // suma cyfr
    long long s = 0;
    while(n > 0){ s += n % 10; n /= 10; }
    return s;
}

void solve(){
    int q;
    cin >> q;
    vector<long long> m(q);
    for(auto &x : m) cin >> x;
    vector<int> ord(q);
    iota(ord.begin(), ord.end(), 0);
    sort(ord.begin(), ord.end(), [&](int a, int b){ return m[a] < m[b]; });

    vector<bool> ans(q, false);
    long long n = 1;
    for(int i : ord){
        while(n < m[i]){ long long s = f(n); n += s * s; } // pierwszy wyraz >= M
        ans[i] = (n == m[i]);
    }
    for(int i = 0; i < q; i++) cout << (ans[i] ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
