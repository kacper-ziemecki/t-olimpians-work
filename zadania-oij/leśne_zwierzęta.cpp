// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Leśne zwierzęta (lsn) - XII MOI, zawody indywidualne, etap III

    Obserwacje:
    1. Zwierzę [a, b] NIE dotyka sprzedanego przedziału [L, R] wtedy i tylko wtedy, gdy b < L
       albo a > R (oba naraz są niemożliwe, bo a <= b i L <= R).
    2. Koszt przesiedleń = K - B(L) - A(R), gdzie K - suma wszystkich kosztów, B(L) - suma kosztów
       zwierząt z b < L, A(R) - suma kosztów zwierząt z a > R. Zysk rozdziela się na część
       zależną tylko od L i tylko od R:
       zysk = [c * R + A(R)] + [c - c * L + B(L)] - K.
    3. Idziemy po R i trzymamy maksimum części z L po L <= R. Można nic nie sprzedać (zysk 0).
    Złożoność: O(n + m).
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
    int n, m;
    long long c;
    cin >> n >> m >> c;
    vector<long long> poA(n + 2, 0), koB(n + 2, 0); // suma kosztów zwierząt o danym a / danym b
    long long K = 0;
    for(int i = 0; i < m; i++){
        int a, b;
        long long k;
        cin >> a >> b >> k;
        poA[a] += k; koB[b] += k; K += k;
    }
    // A(R) = suma kosztów z a > R, B(L) = suma kosztów z b < L
    vector<long long> A(n + 2, 0);
    for(int r = n; r >= 1; r--) A[r] = A[r + 1] + poA[r + 1];
    long long B = 0, bestL = LLONG_MIN, wynik = 0;
    for(int x = 1; x <= n; x++){
        B += koB[x - 1];                    // B(x) = suma kosztów z b <= x - 1
        bestL = max(bestL, c - c * x + B);  // x jako lewy koniec
        wynik = max(wynik, c * x + A[x] + bestL - K); // x jako prawy koniec
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
