// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zespoły (zes) - XV OIJ, II etap

    Obserwacje:
    1. Poziomy w zgranym zespole różnią się najwyżej o 1, więc zespół to trzy osoby z poziomów
       v i v + 1 (dla pewnego v): (v, v, v), (v, v, v + 1) albo (v, v + 1, v + 1).
    2. Sortujemy poziomy i przechodzimy po grupach równych poziomów od najmniejszego.
       Osoby, które zostały bez zespołu na poziomie v - 1, mogą dołączyć już tylko do grupy
       poziomu v - z wyższymi poziomami nie pasują.
    3. Zachłannie w każdej grupie:
       - najpierw ratujemy pozostałych z poziomu v - 1: dwoje pozostałych + 1 osoba z grupy
         albo jedna pozostała + 2 osoby z grupy,
       - z reszty grupy tworzymy jak najwięcej zespołów po 3,
       - resztę z dzielenia przez 3 (0, 1 lub 2 osoby) przekazujemy do następnej grupy.
       Ratowanie się opłaca: taki zespół zabiera z grupy tylko 1 lub 2 osoby, a zespół z samej
       grupy - 3. Pozostali z poziomu v - 1 i tak by przepadli.
    4. Grupy, których poziomy nie są sąsiednie (różnica większa niż 1), nic sobie nie przekazują.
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

void solve(){
    int n;
    cin >> n;
    vector<int> t(n);
    for(int i = 0; i < n; i++) cin >> t[i];
    sort(t.begin(), t.end());

    int zespoly = 0;
    int zostalo = 0;       // ile osób z poprzedniej grupy zostało bez zespołu (0, 1 lub 2)
    int poprzedni = -5;    // poziom poprzedniej grupy
    int i = 0;
    while(i < n){
        int j = i;
        while(j < n && t[j] == t[i]) j++;
        int ile = j - i; // tyle osób ma poziom t[i]

        if(t[i] - poprzedni > 1) zostalo = 0; // pozostali nie pasują do tej grupy
        if(zostalo == 2){
            zespoly++; // (v - 1, v - 1, v)
            ile -= 1;
        }
        else if(zostalo == 1 && ile >= 2){
            zespoly++; // (v - 1, v, v)
            ile -= 2;
        }
        zespoly += ile / 3;
        zostalo = ile % 3;

        poprzedni = t[i];
        i = j;
    }
    cout << zespoly << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
