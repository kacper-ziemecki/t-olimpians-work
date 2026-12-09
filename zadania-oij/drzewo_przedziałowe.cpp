// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Drzewo przedziałowe (drz) - XIX OIJ, II etap (zadanie próbne)

    Obserwacje:
    1. Na każdym poziomie drzewa numery węzłów zaczynają się od potęgi dwójki: poziom z p
       węzłami (p = 1, 2, 4, ...) ma numery od p do 2p - 1. Dla węzła a szukamy więc
       największego p, dla którego p <= a.
    2. Węzły tego poziomu dzielą tablicę T (2^K komórek) na p równych kawałków długości
       2^K / p, a węzeł a jest kawałkiem numer a - p (licząc od 0). Obejmuje więc
       T[(a - p) * dl ... (a - p) * dl + dl - 1], gdzie dl = 2^K / p.
    3. Odczytane węzły pokrywają spójny przedział i każdą komórkę dokładnie raz, więc L to
       najmniejszy lewy koniec, a R - największy prawy koniec spośród tych węzłów.
    4. 2^60 nie mieści się w int, ale mieści się w long long (do ok. 9.2 * 10^18).
    Złożoność: O(N * K).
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

typedef long long ll;

void solve(){
    int k, n;
    cin >> k >> n;
    ll rozmiar = 1; // 2^K - liczba komórek tablicy T
    for(int i = 0; i < k; i++) rozmiar *= 2;

    ll L = rozmiar, R = -1;
    for(int i = 0; i < n; i++){
        ll a;
        cin >> a;
        ll p = 1; // liczba węzłów na poziomie węzła a, numery tego poziomu to p ... 2p - 1
        while(2 * p <= a) p *= 2;
        ll dl = rozmiar / p;       // ile komórek T obejmuje jeden węzeł tego poziomu
        ll lewy = (a - p) * dl;
        ll prawy = lewy + dl - 1;
        if(lewy < L) L = lewy;
        if(prawy > R) R = prawy;
    }
    cout << L << " " << R << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
