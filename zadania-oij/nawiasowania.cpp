// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nawiasowania (naw) - XVI OIJ, II etap

    Obserwacje:
    1. Blok „()()...()” z k parami ma k * (k + 1) / 2 poprawnych fragmentów: każdy z nich to
       kilka kolejnych par „()”, a wyznacza go pierwsza i ostatnia para (k sposobów na jedną
       parę, k - 1 na dwie, ..., 1 na wszystkie k).
    2. Jeśli za blokiem postawimy „)”, to żaden poprawny fragment nie przejdzie przez ten
       nawias (zamyka coś, czego nikt nie otworzył). Bloki rozdzielone „)” liczą się więc
       osobno i ich wyniki się sumują.
    3. Zachłannie: bierzemy największe k, dla którego k * (k + 1) / 2 <= N, wypisujemy blok
       z „)”, odejmujemy i powtarzamy, aż N = 0. Pierwszy blok ma k <= 44 720, a zostaje po nim
       najwyżej k, więc następne bloki są już krótkie - cały napis ma niecałe 90 100 znaków.
    4. k * (k + 1) dochodzi do 2 * 10^9, czyli na granicy int - liczymy w long long.
    Złożoność: O(długość napisu + sqrt(N)).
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
    ll n;
    cin >> n;
    while(n > 0){
        ll k = 1; // największe k, dla którego k * (k + 1) / 2 <= n
        while((k + 1) * (k + 2) / 2 <= n) k++;
        for(ll i = 0; i < k; i++) cout << "()";
        cout << ")"; // oddziela ten blok od następnego
        n -= k * (k + 1) / 2;
    }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
