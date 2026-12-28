// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    PCB (pcb) - XXXIV OI, I etap

    Obserwacje:
    1. Piny procesora idą wokół niego zgodnie z ruchem wskazówek zegara. Ścieżki wychodzące z dołu
       płytki od lewej do prawej, które się nie przecinają, muszą trafiać w piny procesora
       w kolejności przeciwnej, zaczynając od dowolnego miejsca (ścieżki mogą go okrążać).
    2. Po pominięciu zer ciąg musi więc maleć cyklicznie: idąc w kółko (za ostatnim elementem jest
       pierwszy) wartość może wzrosnąć co najwyżej raz.
    3. Dwa razy ten sam pin procesora oznacza odpowiedź NIE. Powtórzenia wykrywamy tablicą.
    Złożoność: O(n).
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
    vector<int> a;
    vector<char> byl(n + 1, 0);
    bool ok = true;
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        if(!x) continue;
        if(byl[x]) ok = false;
        byl[x] = 1;
        a.pb(x);
    }
    int wzrosty = 0;
    for(size_t i = 0; i < a.size(); i++)
        if(a[i] < a[(i + 1) % a.size()]) wzrosty++;
    cout << (ok && wzrosty <= 1 ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
