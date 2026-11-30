// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność iloczynu (pod) - XX OIJ, I etap

    Obserwacje:
    1. 6 = 2 * 3, gdzie 2 i 3 to różne liczby pierwsze. Liczba dzieli się przez 6
       <=> dzieli się jednocześnie przez 2 i przez 3.
    2. Lemat Euklidesa: liczba pierwsza p dzieli iloczyn <=> dzieli co najmniej jeden czynnik
       (iloczyn liczb niepodzielnych przez p też nie dzieli się przez p). Zatem:
       iloczyn jest parzysty <=> któraś A_i jest parzysta,
       iloczyn dzieli się przez 3 <=> któraś A_i dzieli się przez 3.
    3. Dwójka i trójka mogą pochodzić z różnych liczb (np. 2 * 3 = 6 -> TAK), więc wystarczą
       dwie niezależne flagi: "była liczba parzysta" i "była liczba podzielna przez 3".
    4. Samego iloczynu nie liczymy - może mieć ok. 900 000 cyfr ((10^9)^(10^5)), więc nie zmieści
       się w żadnym typie. (Równie dobrze można by trzymać sam iloczyn modulo 6.)
    Złożoność: O(N) czasu, O(1) pamięci.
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

    bool przez2 = false, przez3 = false; // czy któraś liczba dzieli się przez 2 / przez 3 (obs. 2-3)
    for(int i = 0; i < n; i++){
        int a; // A_i <= 10^9 mieści się w int
        cin >> a;
        if(a % 2 == 0) przez2 = true;
        if(a % 3 == 0) przez3 = true;
    }

    cout << (przez2 && przez3 ? "TAK" : "NIE") << endl; // 6 | iloczyn <=> 2 | iloczyn i 3 | iloczyn (obs. 1)
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
